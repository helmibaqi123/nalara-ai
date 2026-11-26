import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST as overrideRoute } from "@/app/api/v1/sessions/[sessionId]/deck/override/route";
import { POST as presentationRoute } from "@/app/api/v1/sessions/[sessionId]/presentation/route";
import { POST as recordingRoute } from "@/app/api/v1/sessions/[sessionId]/recordings/route";
import { InvalidOutputError } from "@/lib/ai/llm";
import { transcribe } from "@/lib/ai/stt";
import { runPresentationReview } from "@/lib/ai/tasks/presentation-review";
import { runQuestionPlan } from "@/lib/ai/tasks/question-plan";
import { requireUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { createAdminClient } from "@/lib/supabase/admin";

import { memoryDb } from "../stubs/memory-db";

vi.mock("@/lib/auth", () => ({ requireUser: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));
// Fungsi asli (mode tiruan) tetap dipakai, tetapi bisa diganti per test.
vi.mock("@/lib/ai/stt", async (original) => {
  const actual = await original<typeof import("@/lib/ai/stt")>();
  return { ...actual, transcribe: vi.fn(actual.transcribe) };
});
vi.mock("@/lib/ai/tasks/presentation-review", async (original) => {
  const actual = await original<typeof import("@/lib/ai/tasks/presentation-review")>();
  return { ...actual, runPresentationReview: vi.fn(actual.runPresentationReview) };
});
vi.mock("@/lib/ai/tasks/question-plan", async (original) => {
  const actual = await original<typeof import("@/lib/ai/tasks/question-plan")>();
  return { ...actual, runQuestionPlan: vi.fn(actual.runQuestionPlan) };
});

const SESSION = "11111111-1111-4111-8111-111111111111";
const RECORDING = "33333333-3333-4333-8333-333333333333";
const PATH = `user-a/${SESSION}/${RECORDING}.webm`;
const WEBM = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1, 2, 3, 4]);

const owned = { session_id: SESSION, user_id: "user-a" };
function setup(session: object = {}, review: object = { relevance: "sesuai" }, audio = WEBM) {
  const memory = memoryDb(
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
          deck_slide_count: 2,
          deck_override: false,
          updated_at: new Date().toISOString(),
          ...session,
        },
      ],
      deck_slides: [
        { ...owned, slide_no: 1, title: "Latar", text: "Catatan panen petani", numbers: [] },
        { ...owned, slide_no: 2, title: "Hasil", text: "Aplikasi sudah diuji", numbers: [] },
      ],
      deck_reviews: [{ ...owned, ...review }],
      recordings: [
        { id: RECORDING, ...owned, kind: "presentation", storage_path: PATH, mime_type: "audio/webm", duration_ms: 40_000, status: "pending_upload" },
      ],
    },
    { [PATH]: audio },
  );
  vi.mocked(createAdminClient).mockReturnValue(memory.db as unknown as ReturnType<typeof createAdminClient>);
  return memory;
}

const context = { params: Promise.resolve({ sessionId: SESSION }) };
const events = [
  { slide_no: 1, offset_ms: 0 },
  { slide_no: 2, offset_ms: 20_000 },
];
let keys = 0;
const submit = (body: object = { recording_id: RECORDING, slide_events: events }, key?: string) =>
  presentationRoute(
    new Request("http://localhost/api", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": key ?? `44444444-4444-4444-8444-${String(++keys).padStart(12, "0")}`,
      },
      body: JSON.stringify(body),
    }),
    context,
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
  vi.mocked(requireUser).mockResolvedValue({ id: "user-a", email: "a@example.invalid" });
});

describe("POST presentation", () => {
  it("menyimpan hasil, menghapus audio (AC-13), dan mengembalikan pertanyaan pertama", async () => {
    const { tables, storage } = setup();
    const response = await submit();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ session_status: "qa_in_progress", answered_count: 0, target_count: 4 });
    expect(body.current_turn).toMatchObject({ seq: 1, is_followup: false });
    expect(storage.has(PATH)).toBe(false);
    expect(tables.recordings[0].status).toBe("deleted");
    expect(tables.slide_events.map((e) => e.offset_ms)).toEqual([0, 20_000]);
    expect(tables.transcripts[0].user_id).toBe("user-a");
    expect(tables.presentation_analyses[0].metrics).toMatchObject({ question_plan: expect.any(Array) });
    expect(tables.qa_turns).toHaveLength(1);
    expect(tables.sessions[0]).toMatchObject({ status: "qa_in_progress", presentation_duration_ms: 40_000 });
  });

  it("memutar ulang respons untuk kunci yang sama dan menolak kunci sama dengan isi lain", async () => {
    setup();
    const key = "55555555-5555-4555-8555-555555555555";
    const first = await (await submit(undefined, key)).json();
    const second = await (await submit(undefined, key)).json();
    expect(second).toEqual(first);
    expect(transcribe).toHaveBeenCalledTimes(1);

    const changed = await submit({ recording_id: RECORDING, slide_events: [events[0]] }, key);
    expect(changed.status).toBe(422);
  });

  it("bisa dicoba lagi tanpa transkripsi ulang bila penyusunan pertanyaan gagal", async () => {
    const { tables } = setup();
    vi.mocked(runQuestionPlan).mockRejectedValueOnce(new AppError("PROVIDER_BUSY", "penuh"));
    const key = "66666666-6666-4666-8666-666666666666";

    expect((await submit(undefined, key)).status).toBe(429);
    expect(tables.sessions[0]).toMatchObject({ status: "failed", failed_stage: "presentation" });

    expect((await submit(undefined, key)).status).toBe(200);
    expect(transcribe).toHaveBeenCalledTimes(1);
    expect(tables.presentation_analyses).toHaveLength(1);
  });

  it("tetap lanjut bila jawaban tinjauan tidak terbaca, tetapi minta ulang bila layanan terganggu", async () => {
    const broken = setup();
    vi.mocked(runPresentationReview).mockRejectedValueOnce(new InvalidOutputError());
    expect((await submit()).status).toBe(200);
    expect(broken.tables.presentation_analyses[0]).toMatchObject({ language_findings: null, coverage_findings: null });

    const down = setup();
    vi.mocked(runPresentationReview).mockRejectedValueOnce(new AppError("UPSTREAM_FAILED", "timeout"));
    expect((await submit()).status).toBe(502);
    expect(down.tables.presentation_analyses ?? []).toHaveLength(0);
    expect(down.tables.sessions[0]).toMatchObject({ status: "failed", failed_stage: "presentation" });
    expect(down.tables.transcripts).toHaveLength(1);
  });

  it("meminta rekam ulang bila suara hampir tidak ada", async () => {
    const { tables, storage } = setup();
    vi.mocked(transcribe).mockResolvedValueOnce({
      text: "halo",
      words: [{ w: "halo", start_ms: 0, end_ms: 100 }],
      segments: [{ text: "halo", start_ms: 0, end_ms: 100 }],
      duration_ms: 5000,
      dropped_segments: 0,
    });
    const response = await submit();

    expect(response.status).toBe(409);
    expect((await response.json()).error.code).toBe("AUDIO_MISSING");
    expect(tables.sessions[0].status).toBe("deck_checked");
    expect(storage.has(PATH)).toBe(false);
    expect(tables.transcripts ?? []).toHaveLength(0);
  });

  it("menolak file yang bukan audio tanpa mengirimnya ke penyedia", async () => {
    setup({}, undefined, new TextEncoder().encode("<html>"));
    expect((await submit()).status).toBe(400);
    expect(transcribe).not.toHaveBeenCalled();
  });

  it.each([
    ["offset awal bukan 0", [{ slide_no: 1, offset_ms: 5 }]],
    ["offset mundur", [events[1], events[0]]],
    ["slide di luar deck", [{ slide_no: 3, offset_ms: 0 }]],
  ])("menolak %s", async (_label, slide_events) => {
    setup();
    expect((await submit({ recording_id: RECORDING, slide_events })).status).toBe(400);
    expect(transcribe).not.toHaveBeenCalled();
  });

  it("menolak permintaan kedua saat analisis masih berjalan, kecuali sudah menggantung", async () => {
    setup({ status: "analyzing_presentation" });
    expect((await submit()).status).toBe(409);

    setup({ status: "analyzing_presentation", updated_at: "2026-11-01T00:00:00.000Z" });
    expect((await submit()).status).toBe(200);
  });

  it("menjawab 404 untuk sesi milik orang lain (AC-20)", async () => {
    const { storage } = setup({ user_id: "user-b" });
    expect((await submit()).status).toBe(404);
    expect(storage.has(PATH)).toBe(true);
  });

  it("mewajibkan Idempotency-Key", async () => {
    setup();
    expect((await submit(undefined, "bukan-uuid")).status).toBe(400);
  });
});

describe("deck tidak sesuai (AC-8)", () => {
  const post = (body?: object) =>
    new Request("http://localhost/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
  const recording = { kind: "presentation", mime_type: "audio/webm", size_bytes: 1000, duration_ms: 5000 };

  it("menahan unggahan sampai pengguna memilih tetap lanjut", async () => {
    const { tables, db } = setup({}, { relevance: "tidak" });
    Object.assign(db.storage, {
      from: () => ({
        createSignedUploadUrl: async () => ({ data: { signedUrl: "https://upload.example", token: "t" }, error: null }),
      }),
    });

    expect((await recordingRoute(post(recording), context)).status).toBe(409);
    expect((await overrideRoute(post(), context)).status).toBe(200);
    expect(tables.sessions[0].deck_override).toBe(true);
    expect((await recordingRoute(post(recording), context)).status).toBe(201);
  });

  it("menolak konfirmasi bila deck tidak dinilai bermasalah", async () => {
    setup();
    expect((await overrideRoute(post(), context)).status).toBe(409);
  });
});
