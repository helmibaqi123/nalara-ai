import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST as presentationRoute } from "@/app/api/v1/sessions/[sessionId]/presentation/route";
import { POST as answerRoute } from "@/app/api/v1/sessions/[sessionId]/qa/turns/[turnId]/answer/route";
import { POST as endRoute } from "@/app/api/v1/sessions/[sessionId]/qa/end/route";
import { GET as qaRoute } from "@/app/api/v1/sessions/[sessionId]/qa/route";
import { POST as recordingRoute } from "@/app/api/v1/sessions/[sessionId]/recordings/route";
import { GET as getReportRoute, POST as postReportRoute } from "@/app/api/v1/sessions/[sessionId]/report/route";
import { GET as practicesRoute } from "@/app/api/v1/practices/route";
import { InvalidOutputError } from "@/lib/ai/llm";
import { transcribe } from "@/lib/ai/stt";
import { runAdvice } from "@/lib/ai/tasks/advice";
import { runAnswerEval } from "@/lib/ai/tasks/answer-eval";
import { requireUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { createAdminClient } from "@/lib/supabase/admin";
import { AI_BUDGET } from "@/lib/usage";

import { memoryDb } from "../stubs/memory-db";

vi.mock("@/lib/auth", () => ({ requireUser: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));
vi.mock("@/lib/ai/stt", async (original) => {
  const actual = await original<typeof import("@/lib/ai/stt")>();
  return { ...actual, transcribe: vi.fn(actual.transcribe) };
});
vi.mock("@/lib/ai/tasks/answer-eval", async (original) => {
  const actual = await original<typeof import("@/lib/ai/tasks/answer-eval")>();
  return { ...actual, runAnswerEval: vi.fn(actual.runAnswerEval) };
});
vi.mock("@/lib/ai/tasks/advice", async (original) => {
  const actual = await original<typeof import("@/lib/ai/tasks/advice")>();
  return { ...actual, runAdvice: vi.fn(actual.runAdvice) };
});

const SESSION = "11111111-1111-4111-8111-111111111111";
const WEBM = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1, 2, 3, 4]);
const owned = { session_id: SESSION, user_id: "user-a" };

let memory: ReturnType<typeof memoryDb>;
let counter = 0;
const uuid = () => `77777777-7777-4777-8777-${String(++counter).padStart(12, "0")}`;
const context = { params: Promise.resolve({ sessionId: SESSION }) };

const request = (method: string, body?: object, key = uuid()) =>
  new Request("http://localhost/api", {
    method,
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: body ? JSON.stringify(body) : undefined,
  });

// Sesi dengan role dosen: 4 pertanyaan utama, 1 sanggahan.
async function startQa() {
  const presentation = uuid();
  const path = `user-a/${SESSION}/${presentation}.webm`;
  memory = memoryDb(
    {
      sessions: [
        {
          id: SESSION,
          user_id: "user-a",
          status: "deck_checked",
          failed_stage: null,
          event_type_id: "sidang",
          role_id: "dosen",
          theme_id: "teknik",
          target_duration_sec: 60,
          qa_question_target: 4,
          deck_slide_count: 1,
          deck_override: false,
          total_score: null,
          created_at: "2026-11-27T01:00:00+00:00",
        },
      ],
      deck_slides: [
        { ...owned, slide_no: 1, title: "Hasil", text: "Aplikasi sudah diuji", numbers: [], word_count: 3, min_font_size_pt: 24 },
      ],
      deck_reviews: [
        { ...owned, relevance: "sesuai", structure_items: [{ id: "section:hasil", label: "Hasil", pass: true, valid: true }] },
      ],
      recordings: [
        { id: presentation, ...owned, kind: "presentation", storage_path: path, mime_type: "audio/webm", duration_ms: 60_000, status: "pending_upload" },
      ],
    },
    { [path]: WEBM },
  );
  vi.mocked(createAdminClient).mockReturnValue(memory.db as unknown as ReturnType<typeof createAdminClient>);
  const response = await presentationRoute(
    request("POST", { recording_id: presentation, slide_events: [{ slide_no: 1, offset_ms: 0 }] }),
    context,
  );
  expect(response.status).toBe(200);
  return response.json();
}

const upload = async (turnId: string) => {
  const response = await recordingRoute(
    request("POST", { kind: "answer", qa_turn_id: turnId, mime_type: "audio/webm", size_bytes: 100, duration_ms: 5000 }),
    context,
  );
  return { status: response.status, body: await response.json() };
};

const answer = async (turnId: string, recordingId?: string, key?: string) => {
  const recording = recordingId ?? (await upload(turnId)).body.recording_id;
  return answerRoute(request("POST", { recording_id: recording, pre_record_delay_ms: 1500 }, key), {
    params: Promise.resolve({ sessionId: SESSION, turnId }),
  });
};

const evaluation = (followup: string | null) => ({
  evaluation: {
    no_substance: false,
    items: { core_answered: { value: false, evidence: null, valid: true } },
    followup_needed: Boolean(followup),
    followup_question: followup,
    better_answer_example: null,
  },
  meta: { model: "mock", prompt_id: "answer-eval", prompt_version: "3", attempts: 1, injection_detected: false },
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
  vi.mocked(requireUser).mockResolvedValue({ id: "user-a", email: "a@example.invalid" });
});

describe("satu sesi utuh", () => {
  it("berjalan dari pertanyaan pertama sampai laporan (AC-14, 18)", async () => {
    let state = await startQa();

    // Pertanyaan 1 mendapat satu lanjutan; jawaban lanjutan tidak boleh memicu lanjutan lagi.
    vi.mocked(runAnswerEval)
      .mockResolvedValueOnce(evaluation("Bisa beri contohnya?"))
      .mockResolvedValueOnce(evaluation("Lanjutan kedua yang tidak boleh muncul?"));
    state = await (await answer(state.current_turn.id)).json();
    expect(state.current_turn).toMatchObject({ is_followup: true, question_text: "Bisa beri contohnya?", seq: 2 });
    expect(state.answered_count).toBe(0);

    state = await (await answer(state.current_turn.id)).json();
    expect(state.current_turn).toMatchObject({ is_followup: false, seq: 3 });
    expect(state.answered_count).toBe(1);

    while (state.current_turn) state = await (await answer(state.current_turn.id)).json();
    expect(state).toMatchObject({ session_status: "scoring", answered_count: 4 });
    expect(memory.tables.qa_turns.filter((turn) => turn.parent_turn_id === null)).toHaveLength(4);
    // Sanggahan diajukan paling akhir.
    expect(memory.tables.qa_turns.at(-1)?.is_challenge).toBe(true);
    expect(memory.storage.size).toBe(0);

    const response = await postReportRoute(request("POST"), context);
    const report = await response.json();
    expect(response.status).toBe(200);
    expect(report.aspects).toHaveLength(11);
    expect(report.total_score).toBeGreaterThan(0);
    expect(report.weights).toMatchObject({ basis: "rubrik", groups: { tanya_jawab: 0.6 } });
    expect(report.qa_turns).toHaveLength(5);
    expect(report.summary).toBeTruthy();
    expect(report.transcript.presentation).toContain("Selamat pagi");
    expect(report.disclaimer).toContain("bukan penilaian resmi");
    expect(memory.tables.sessions[0]).toMatchObject({ status: "completed", total_score: report.total_score });
    // Teks slide dihapus setelah laporan jadi.
    expect(memory.tables.deck_slides[0]).toMatchObject({ text: null, title: null });

    const again = await getReportRoute(request("GET"), context);
    expect(await again.json()).toEqual(report);
  });

  it("tetap membuat laporan dengan ringkasan kode bila percobaan saran sudah habis", async () => {
    const state = await startQa();
    await answer(state.current_turn.id);
    expect((await endRoute(request("POST"), context)).status).toBe(200);

    // Selama percobaan masih ada, gangguan layanan tetap bisa dicoba lagi.
    vi.mocked(runAdvice).mockRejectedValueOnce(new AppError("UPSTREAM_FAILED", "gangguan"));
    expect((await postReportRoute(request("POST"), context)).status).toBe(502);
    expect(memory.tables.sessions[0].status).toBe("scoring");

    memory.tables.api_usage = Array.from({ length: AI_BUDGET.advice }, () => ({
      ...owned,
      kind: "llm",
      prompt_id: "advice",
    }));
    const response = await postReportRoute(request("POST"), context);
    const report = await response.json();

    expect(response.status).toBe(200);
    // Batasnya tetap berlaku: layanan AI tidak dipanggil lagi.
    expect(runAdvice).toHaveBeenCalledTimes(1);
    expect(report.advice).toEqual([]);
    expect(report.summary).toContain("Bagian terkuatmu");
    expect(report.total_score).toBeGreaterThan(0);
    expect(memory.tables.sessions[0].status).toBe("completed");
  });
});

describe("menjawab", () => {
  it("hanya menilai sekali walau dikirim dua kali (AC-16)", async () => {
    const state = await startQa();
    const turnId = state.current_turn.id;
    const recording = (await upload(turnId)).body.recording_id;
    const key = uuid();

    await answer(turnId, recording, key);
    await answer(turnId, recording, key);
    await answer(turnId, recording);

    expect(runAnswerEval).toHaveBeenCalledTimes(1);
    expect(memory.tables.qa_turns).toHaveLength(2);
  });

  it("tidak mentranskripsi ulang bila penilaian gagal karena gangguan layanan", async () => {
    const state = await startQa();
    const turnId = state.current_turn.id;
    const recording = (await upload(turnId)).body.recording_id;
    vi.mocked(runAnswerEval).mockRejectedValueOnce(new AppError("PROVIDER_BUSY", "penuh"));
    vi.mocked(transcribe).mockClear();

    expect((await answer(turnId, recording)).status).toBe(429);
    const waiting = await (await qaRoute(request("GET"), context)).json();
    expect(waiting.current_turn).toMatchObject({ id: turnId, pending_recording_id: recording });

    expect((await answer(turnId, recording)).status).toBe(200);
    expect(transcribe).toHaveBeenCalledTimes(1);
    // Jawaban tanpa pancingan, agar "eee" tidak dianggap sudah mulai menjawab.
    expect(vi.mocked(transcribe).mock.calls[0][0].hint).toBeUndefined();
    expect(memory.tables.qa_turns[0].status).toBe("evaluated");
  });

  it("melewati giliran bila jawaban AI tidak terbaca", async () => {
    const state = await startQa();
    vi.mocked(runAnswerEval).mockRejectedValueOnce(new InvalidOutputError());
    const next = await (await answer(state.current_turn.id)).json();

    expect(memory.tables.qa_turns[0].status).toBe("failed");
    expect(next.current_turn.seq).toBe(2);
  });

  it("tidak memanggil AI untuk jawaban kosong", async () => {
    const state = await startQa();
    vi.mocked(transcribe).mockResolvedValueOnce({
      text: "Terima kasih.",
      words: [{ w: "Terima", start_ms: 4000, end_ms: 4300 }],
      segments: [],
      duration_ms: 5000,
      dropped_segments: 0,
    });
    await answer(state.current_turn.id);

    expect(runAnswerEval).not.toHaveBeenCalled();
    expect(memory.tables.qa_turns[0]).toMatchObject({
      status: "evaluated",
      silence_before_ms: 5500,
      evaluation: expect.objectContaining({ no_substance: true }),
    });
  });

  it("menolak jawaban lebih dari 2 menit, baik yang dilaporkan maupun yang asli (AC-21)", async () => {
    const state = await startQa();
    const turnId = state.current_turn.id;
    const declared = await recordingRoute(
      request("POST", { kind: "answer", qa_turn_id: turnId, mime_type: "audio/webm", size_bytes: 100, duration_ms: 121_000 }),
      context,
    );
    expect(declared.status).toBe(400);

    vi.mocked(transcribe).mockResolvedValueOnce({
      text: "panjang sekali jawabannya",
      words: [],
      segments: [],
      duration_ms: 150_000,
      dropped_segments: 0,
    });
    expect((await answer(turnId)).status).toBe(400);
    expect(memory.tables.qa_turns[0].status).toBe("asked");
    expect(memory.storage.size).toBe(0);
    expect(runAnswerEval).not.toHaveBeenCalled();
  });

  it("menolak rekaman untuk pertanyaan yang sudah dijawab", async () => {
    const state = await startQa();
    await answer(state.current_turn.id);
    expect((await upload(state.current_turn.id)).status).toBe(409);
  });

  it("hanya bisa diakhiri setelah ada jawaban", async () => {
    const state = await startQa();
    expect((await endRoute(request("POST"), context)).status).toBe(409);
    await answer(state.current_turn.id);

    const ended = await (await endRoute(request("POST"), context)).json();
    expect(ended).toMatchObject({ session_status: "scoring", current_turn: null });
    expect((await postReportRoute(request("POST"), context)).status).toBe(200);
  });

  it("menolak laporan sebelum tanya jawab selesai", async () => {
    await startQa();
    expect((await postReportRoute(request("POST"), context)).status).toBe(409);
    expect((await getReportRoute(request("GET"), context)).status).toBe(409);
  });

  it("menjawab 404 untuk pengguna lain pada semua endpoint (AC-20)", async () => {
    const state = await startQa();
    vi.mocked(requireUser).mockResolvedValue({ id: "user-b", email: "b@example.invalid" });

    expect((await qaRoute(request("GET"), context)).status).toBe(404);
    expect((await endRoute(request("POST"), context)).status).toBe(404);
    expect((await getReportRoute(request("GET"), context)).status).toBe(404);
    expect((await postReportRoute(request("POST"), context)).status).toBe(404);
    const response = await answer(state.current_turn.id, uuid());
    expect(response.status).toBe(404);
    const history = await (await practicesRoute(request("GET"), undefined)).json();
    expect(history.items).toEqual([]);
  });
});
