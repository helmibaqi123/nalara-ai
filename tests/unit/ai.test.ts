import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { generateJson } from "@/lib/ai/llm";
import type { RenderedPrompt } from "@/lib/ai/prompts";
import { deckReviewSchema, questionPlanSchema, toResponseSchema } from "@/lib/ai/schemas";
import { parseTranscription } from "@/lib/ai/stt";
import { runAdvice } from "@/lib/ai/tasks/advice";
import { runAnswerEval, usesOwnWords } from "@/lib/ai/tasks/answer-eval";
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

  it("meminta perbaikan bila sanggahan hanya mengonfirmasi angka berbeda", async () => {
    const main = question("Mengapa memilih black box?", { from_finding: true });
    reply(
      plan(main, question("Mana yang benar, akurasi 85 persen atau 82 persen?")),
      plan(main, question("Apa batas pengujian ini?")),
    );
    const finding = { slide_no: 1, text: "angka_berbeda, slide 1", mustAsk: true, confirm: "85%" };
    const result = await run([finding]);

    expect(requests[1].body.input).toContain("konfirmasi angka");
    expect(result.questions[1].question_text).toBe("Apa batas pengujian ini?");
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

const turnQuestion = { text: "Mengapa memilih black box?", is_challenge: false, slide_nos: [2] };
const spoken = "Karena kami ingin menguji dari sisi pengguna, dan dari 12 kasus uji semuanya lolos.";

describe("penilaian jawaban", () => {
  const item = (value: boolean | null, evidence: string | null = null) => ({ value, evidence });
  const output = (checklist: object = {}, extra: object = {}) => ({
    no_substance: false,
    checklist: {
      core_answered: item(true, "kami ingin menguji dari sisi pengguna"),
      on_topic: item(true),
      data_based: item(true, "dari 12 kasus uji semuanya lolos"),
      consistent_with_deck: item(true),
      guessing: item(false),
      concise: item(true),
      appropriate_language: item(true),
      responds_to_challenge: item(true, "kutipan"),
      ...checklist,
    },
    followup_needed: false,
    followup_question: null,
    better_answer_example: null,
    injection_detected: false,
    ...extra,
  });
  const run = (question = turnQuestion) =>
    runAnswerEval({ modules, question, previous: null, slides, segments, events, answer: spoken, record });

  it("mengabaikan butir sanggahan untuk pertanyaan biasa", async () => {
    reply(output());
    expect((await run()).evaluation.items.responds_to_challenge).toMatchObject({ value: null, valid: true });
  });

  it("menandai klaim tanpa kutipan sah, tetapi tidak membuang penilaian 'tidak ada'", async () => {
    reply(output({ data_based: item(true, "kami punya seribu responden"), guessing: item(false) }));
    const { evaluation } = await run();
    expect(evaluation.items.data_based).toMatchObject({ value: true, valid: false, evidence: null });
    expect(evaluation.items.guessing).toMatchObject({ value: false, valid: true });
    expect(requests).toHaveLength(2);
  });

  it("membuang pertanyaan lanjutan dan contoh jawaban yang memuat angka karangan", async () => {
    reply(
      output({}, {
        followup_needed: true,
        followup_question: "Mengapa hanya 95 persen yang lolos?",
        better_answer_example: "Dari 500 kasus uji semuanya lolos.",
      }),
    );
    const { evaluation } = await run();
    expect(evaluation).toMatchObject({ followup_needed: false, followup_question: null, better_answer_example: null });
  });
});

describe("contoh jawaban lebih baik", () => {
  // Kasus nyata dari uji coba: model mengarang pretest dan uji t untuk jawaban yang mengelak.
  const evasive = "Mungkin sudah setara sih Pak, kayaknya sama saja karena dari sekolah yang sama, ya begitulah.";
  const invented =
    "Kami memastikan kedua kelas setara dengan membandingkan nilai pretest awal mereka menggunakan uji-t.";

  it("menolak isi yang tidak pernah diucapkan, tetapi menerima penyusunan ulang", () => {
    expect(usesOwnWords(invented, evasive)).toBe(false);
    expect(
      usesOwnWords(
        "Pretest kami berikan ke kedua kelas, dan rata-ratanya tidak berbeda nyata sehingga setara.",
        "Kami memberi pretest ke kedua kelas, lalu rata-ratanya diuji dan tidak berbeda nyata, jadi kami anggap setara.",
      ),
    ).toBe(true);
  });

  it("tidak membuat contoh bila inti pertanyaan belum terjawab", async () => {
    const item = (value: boolean | null, evidence: string | null = null) => ({ value, evidence });
    reply({
      no_substance: false,
      checklist: {
        core_answered: item(false),
        on_topic: item(true),
        data_based: item(false),
        consistent_with_deck: item(true),
        guessing: item(true, "kayaknya sama saja"),
        concise: item(true),
        appropriate_language: item(true),
        responds_to_challenge: item(null),
      },
      followup_needed: false,
      followup_question: null,
      better_answer_example: "Sudah setara karena dari sekolah yang sama.",
      injection_detected: false,
    });
    const result = await runAnswerEval({
      modules, question: turnQuestion, previous: null, slides, segments, events, answer: evasive, record,
    });
    expect(result.evaluation.better_answer_example).toBeNull();
  });
});

describe("saran laporan", () => {
  const run = () =>
    runAdvice({
      modules,
      total: 62.4,
      priority: ["ketepatan_jawaban", "bahasa_sikap"],
      aspects: "- id: ketepatan_jawaban | skor: 40\n- id: bahasa_sikap | skor: 88",
      examples: [{ question: "Apa?", example: "Kami menguji dua belas kasus." }],
      record,
    });
  const entry = (aspect_id: string, advice: string, example_from_user: string | null = null) => ({
    aspect_id,
    advice,
    example_from_user,
  });

  it("mengurutkan sesuai prioritas dan hanya menerima contoh milik pengguna", async () => {
    reply({
      summary: "Skor 62 sudah baik.",
      advice: [
        entry("bahasa_sikap", "Latih tiga kalimat pembuka.", "contoh karangan"),
        entry("ketepatan_jawaban", "Jawab inti dulu.", "Kami menguji dua belas kasus."),
      ],
      injection_detected: false,
    });
    const result = await run();
    expect(result.advice.map((a) => a.aspect_id)).toEqual(["ketepatan_jawaban", "bahasa_sikap"]);
    expect(result.advice.map((a) => a.example_from_user)).toEqual(["Kami menguji dua belas kasus.", null]);
    expect(result.summary).toContain("62");
  });

  it("membuang ringkasan dan saran yang menyebut angka tidak ada di data", async () => {
    reply({
      summary: "Kamu naik 25 persen dari sesi lalu.",
      advice: [entry("ketepatan_jawaban", "Targetkan skor 95."), entry("bahasa_sikap", "Kurangi kata cakapan.")],
      injection_detected: false,
    });
    const result = await run();
    expect(result.summary).toBeNull();
    expect(result.advice.map((a) => a.aspect_id)).toEqual(["bahasa_sikap"]);
  });
});
