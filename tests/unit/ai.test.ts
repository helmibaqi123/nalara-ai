import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { generateJson } from "@/lib/ai/llm";
import type { RenderedPrompt } from "@/lib/ai/prompts";
import { deckReviewSchema, questionPlanSchema, toResponseSchema } from "@/lib/ai/schemas";
import { parseTranscription } from "@/lib/ai/stt";
import { sessionModules } from "@/lib/ai/tasks/context";
import { runPresentationReview } from "@/lib/ai/tasks/presentation-review";
import { runQuestionPlan } from "@/lib/ai/tasks/question-plan";

// Berkas ini menguji klien asli dengan fetch tiruan; tidak ada panggilan ke jaringan.
vi.stubEnv("AI_MOCK", "0");
vi.stubEnv("GEMINI_API_KEY", "kunci-uji");

const record = vi.fn(async () => {});
const requests: { headers: Record<string, string>; body: Record<string, unknown> }[] = [];

function reply(...responses: (object | { status: number })[]) {
  const queue = [...responses];
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    requests.push({ headers: init.headers as Record<string, string>, body: JSON.parse(init.body as string) });
    const next = queue.shift() ?? responses.at(-1)!;
    if ("status" in next && typeof next.status === "number") {
      return new Response("{}", { status: next.status, headers: { "retry-after": "0.001" } });
    }
    return Response.json({
      status: "completed",
      steps: [{ type: "thought" }, { type: "model_output", content: [{ type: "text", text: JSON.stringify(next) }] }],
      usage: { total_input_tokens: 10, total_output_tokens: 5, total_thought_tokens: 2 },
    });
  });
}

const prompt: RenderedPrompt = {
  id: "deck-review",
  version: "1",
  system: "sistem",
  user: "data",
  temperature: 0.1,
  maxOutputTokens: 100,
  thinkingLevel: "low",
};
const schema = z.object({ answer: z.string() });
const ask = (check?: (value: { answer: string }) => string[]) =>
  generateJson({ prompt, schema, record, check, mock: () => ({ answer: "tiruan" }) });

beforeEach(() => {
  requests.length = 0;
  record.mockClear();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
});
afterEach(() => vi.unstubAllGlobals());

describe("klien LLM", () => {
  it("tidak meminta penyedia menyimpan data dan mencatat pemakaian", async () => {
    reply({ answer: "ya" });
    expect((await ask()).data).toEqual({ answer: "ya" });
    expect(requests[0].body).toMatchObject({
      store: false,
      system_instruction: "sistem",
      input: "data",
      generation_config: { temperature: 0.1, max_output_tokens: 100, thinking_level: "low" },
      response_format: { type: "text", mime_type: "application/json" },
    });
    expect(requests[0].headers["x-goog-api-key"]).toBe("kunci-uji");
    expect(record).toHaveBeenCalledWith(expect.objectContaining({ tokens_in: 10, tokens_out: 7, status: "ok" }));
  });

  it("meminta perbaikan satu kali bila keluaran melanggar aturan", async () => {
    reply({ answer: "salah" }, { answer: "benar" });
    const result = await ask((value) => (value.answer === "salah" ? ["jawaban salah"] : []));
    expect(result.data.answer).toBe("benar");
    expect(result.problems).toEqual([]);
    expect(requests[1].body.input).toContain("jawaban salah");
  });

  it("gagal bila dua kali tidak sesuai skema", async () => {
    reply({ lain: 1 });
    await expect(ask()).rejects.toMatchObject({ code: "UPSTREAM_FAILED" });
    expect(requests).toHaveLength(2);
  });

  it("mencoba sampai tiga kali saat server penyedia bermasalah", async () => {
    vi.useFakeTimers();
    reply({ status: 503 }, { status: 503 }, { answer: "pulih" });
    const pending = ask();
    await vi.runAllTimersAsync();

    expect((await pending).data.answer).toBe("pulih");
    expect(requests).toHaveLength(3);
    vi.useRealTimers();
  });

  it("menjawab PROVIDER_BUSY bila kuota penyedia habis", async () => {
    reply({ status: 429 });
    await expect(ask()).rejects.toMatchObject({ code: "PROVIDER_BUSY" });
    expect(requests).toHaveLength(2);
  });

  it("menulis nilai kosong sebagai daftar tipe, bukan anyOf", () => {
    const output = JSON.stringify(toResponseSchema(deckReviewSchema));
    expect(output).toContain('"type":["integer","null"]');
    expect(output).not.toContain("anyOf");
    expect(output).not.toContain("$schema");
    expect(() => toResponseSchema(questionPlanSchema)).not.toThrow();
  });
});

describe("transkripsi", () => {
  it("membuang segmen hening beserta katanya", () => {
    const result = parseTranscription(
      {
        duration: 12,
        segments: [
          { start: 0, end: 2, text: " Selamat pagi.", no_speech_prob: 0.01, avg_logprob: -0.2 },
          { start: 5, end: 7, text: " Terima kasih telah menonton.", no_speech_prob: 0.2, avg_logprob: -0.3 },
          { start: 8, end: 9, text: " hmm", no_speech_prob: 0.9, avg_logprob: -1.4 },
        ],
        words: [
          { word: "Selamat", start: 0, end: 1 },
          { word: "pagi", start: 1, end: 2 },
          { word: "menonton", start: 6, end: 7 },
          { word: "hmm", start: 8, end: 9 },
        ],
      },
      1000,
    );
    expect(result.text).toBe("Selamat pagi.");
    expect(result.words.map((word) => word.w)).toEqual(["Selamat", "pagi"]);
    expect(result).toMatchObject({ duration_ms: 12_000, dropped_segments: 2 });
  });
});

const modules = sessionModules({ event_type_id: "sidang", role_id: "dosen", theme_id: "teknik" });
const slides = [
  { slide_no: 1, title: "Latar", text: "Akurasi 85% pada data uji" },
  { slide_no: 2, title: "Metode", text: "Pengujian black box" },
];
const segments = [{ text: "kami memakai metode black box gitu untuk menguji aplikasi", start_ms: 3000, end_ms: 6000 }];
const events = [{ slide_no: 1, offset_ms: 0 }];

describe("tinjauan presentasi", () => {
  it("membuat temuan salam dari kode dan membuang kutipan karangan", async () => {
    reply({
      has_greeting: false,
      has_closing: true,
      language_findings: [
        { type: "tidak_baku", quote: "black box gitu", timestamp: "99:99", suggestion: "metode black box" },
        { type: "sikap", quote: "kalimat yang tidak pernah diucapkan", timestamp: "00:00", suggestion: "x" },
      ],
      skipped_points: [{ slide_no: 9, point: "slide tidak ada" }],
      speech_structure: [
        { id: "opening_states_topic", pass: true, evidence: "karangan sama sekali tidak ada" },
        { id: "transitions_clear", pass: false, evidence: null },
        { id: "has_conclusion", pass: false, evidence: null },
      ],
      injection_detected: false,
    });
    const result = await runPresentationReview({ modules, slides, segments, events, record });

    expect(result.language_findings.map((item) => item.type)).toEqual(["sapaan", "tidak_baku"]);
    expect(result.language_findings[1].at_ms).toBe(3000);
    expect(result.skipped_points).toEqual([]);
    // Klaim "ada" tanpa kutipan sah tidak dihitung; klaim "tidak ada" tetap sah.
    expect(result.speech_structure.map((item) => item.valid)).toEqual([false, true, true]);
    expect(requests).toHaveLength(2);
  });
});

describe("rencana pertanyaan", () => {
  const question = (text: string, extra: object = {}) => ({
    question_text: text,
    slide_nos: [1],
    from_finding: false,
    intent: "uji",
    ...extra,
  });
  const plan = (main: object, challenge: object) => ({
    questions: [main],
    challenge_question: challenge,
    injection_detected: false,
  });
  const run = (findings: { slide_no: number; text: string; mustAsk: boolean }[] = []) =>
    runQuestionPlan({ modules, slides, segments, events, findings, targetCount: 2, record });

  it("mewajibkan sanggahan lewat skema dan menaruhnya di akhir", async () => {
    reply(plan(question("Mengapa memilih pengujian black box?"), question("Apa keterbatasan pengujian Anda?")));
    const result = await run();

    expect(result.questions.map((q) => q.is_challenge)).toEqual([false, true]);
    const format = requests[0].body.response_format as { schema: { required: string[] } };
    expect(format.schema.required).toContain("challenge_question");
  });

  it("gagal bila model tidak pernah memberi sanggahan", async () => {
    reply({ questions: [question("Mengapa memilih black box?")], injection_detected: false });
    await expect(run()).rejects.toMatchObject({ code: "UPSTREAM_FAILED" });
  });

  it("tidak meminta sanggahan dari role yang tidak memberi sanggahan", async () => {
    reply({ questions: [question("Bisa kasih contohnya?"), question("Apa hubungannya?")], injection_detected: false });
    const friend = sessionModules({ event_type_id: "kelas", role_id: "teman_sebaya", theme_id: "teknik" });
    const result = await runQuestionPlan({
      modules: friend, slides, segments, events, findings: [], targetCount: 2, record,
    });
    expect(result.questions.map((q) => q.is_challenge)).toEqual([false, false]);
  });

  it("tidak pernah meloloskan angka karangan", async () => {
    reply(plan(question("Mengapa akurasi Anda 97 persen?"), question("Apa arti akurasi 85 persen tersebut?")));
    await expect(run()).rejects.toMatchObject({ code: "UPSTREAM_FAILED" });
    expect(requests[1].body.input).toContain("angka yang ada di deck");
  });

  it("meminta perbaikan bila temuan wajib tidak ditanyakan", async () => {
    const challenge = question("Apa batasannya?");
    reply(
      plan(question("Mengapa memilih black box?"), challenge),
      plan(question("Bisa dijelaskan angka pada slide dua?", { slide_nos: [2], from_finding: true }), challenge),
    );
    const result = await run([{ slide_no: 2, text: "poin_terlewat, slide 2: x", mustAsk: true }]);
    expect(result.questions[0].from_finding).toBe(true);
    expect(requests).toHaveLength(2);
    expect(result.meta.unmet).toBe(0);
  });
});
