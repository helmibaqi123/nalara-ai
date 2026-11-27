import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET as listRoute } from "@/app/api/v1/practices/route";
import { GET as detailRoute, PATCH as renameRoute } from "@/app/api/v1/practices/[practiceId]/route";
import { POST as deckRoute } from "@/app/api/v1/sessions/[sessionId]/deck/route";
import { POST as createRoute } from "@/app/api/v1/sessions/route";
import { requireUser } from "@/lib/auth";
import { cleanTitle, practiceName } from "@/lib/practice-name";
import { previousAdvice } from "@/lib/practices";
import { createAdminClient, type AdminClient } from "@/lib/supabase/admin";

import { memoryDb } from "../stubs/memory-db";

vi.mock("@/lib/auth", () => ({ requireUser: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));

const id = (n: number) => `${String(n).repeat(8)}-1111-4111-8111-111111111111`;
const ROOT = id(1);
const REPEAT = id(2);
const FAILED = id(3);
const OTHER_ROOT = id(4);
const FOREIGN = id(5);

const session = (sessionId: string, values: object = {}) => ({
  id: sessionId,
  user_id: "user-a",
  repeat_of: null,
  title: null,
  status: "completed",
  event_type_id: "sidang",
  role_id: "dosen",
  theme_id: "teknik",
  target_duration_sec: 300,
  qa_question_target: 4,
  total_score: 60,
  failed_stage: null,
  deck_override: false,
  deck_file_hash: null,
  created_at: "2026-11-20T01:00:00+00:00",
  ...values,
});

let memory: ReturnType<typeof memoryDb>;
function setup() {
  memory = memoryDb({
    consents: [
      { user_id: "user-a", kind: "age_18", version: "2026-11-v1" },
      { user_id: "user-a", kind: "data_processing", version: "2026-11-v1" },
    ],
    sessions: [
      session(ROOT, { title: "PantauKolam", total_score: 62 }),
      session(REPEAT, { repeat_of: ROOT, total_score: 74, created_at: "2026-11-25T01:00:00+00:00" }),
      session(FAILED, { repeat_of: ROOT, status: "failed", total_score: null, created_at: "2026-11-26T01:00:00+00:00" }),
      session(OTHER_ROOT, { status: "qa_in_progress", total_score: null, created_at: "2026-11-24T01:00:00+00:00" }),
      session(id(6), { status: "deck_checked", created_at: "2026-11-27T01:00:00+00:00" }),
      session(FOREIGN, { user_id: "user-b", title: "Milik orang lain" }),
    ],
    qa_turns: [
      { id: "t1", session_id: OTHER_ROOT, user_id: "user-a", parent_turn_id: null, status: "evaluated" },
      { id: "t2", session_id: OTHER_ROOT, user_id: "user-a", parent_turn_id: null, status: "asked" },
    ],
    reports: [
      {
        session_id: REPEAT,
        user_id: "user-a",
        total_score: 74,
        advice: [1, 2, 3, 4].map((n) => ({ aspect_id: "bahasa_sikap", advice: `Saran ${n}` })),
      },
    ],
  });
  vi.mocked(createAdminClient).mockReturnValue(memory.db as unknown as AdminClient);
  return memory;
}

const request = (method: string, body?: object, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api", {
    method,
    headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID(), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
const practice = (practiceId: string) => ({ params: Promise.resolve({ practiceId }) });

const list = async () => (await (await listRoute(request("GET"), undefined)).json()).items;

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
  vi.mocked(requireUser).mockResolvedValue({ id: "user-a", email: "a@example.invalid" });
  setup();
});

describe("daftar latihan", () => {
  it("mengelompokkan percobaan, menyembunyikan yang tanpa tanya jawab (AC-24), terbaru dulu", async () => {
    const items = await list();

    expect(items.map((item: { id: string }) => item.id)).toEqual([ROOT, OTHER_ROOT]);
    expect(items[0]).toMatchObject({ title: "PantauKolam", last_attempt_at: "2026-11-25T01:00:00+00:00" });
    expect(items[0].attempts.map((a: { session_id: string; number: number }) => [a.number, a.session_id])).toEqual([
      [2, REPEAT],
      [1, ROOT],
    ]);
    expect(items[1].attempts[0]).toMatchObject({ status: "qa_in_progress", answered_count: 1, target_count: 4 });
  });

  it("menjawab 404 untuk milik orang lain, id percobaan ulang, atau latihan tanpa percobaan layak", async () => {
    for (const target of [FOREIGN, REPEAT, id(6), "bukan-uuid"]) {
      expect((await detailRoute(request("GET"), practice(target))).status, target).toBe(404);
    }
    expect((await detailRoute(request("GET"), practice(ROOT))).status).toBe(200);
  });

  it("mengambil 3 saran percobaan selesai terakhir", async () => {
    const item = (await list())[0];
    const previous = await previousAdvice(memory.db as unknown as AdminClient, "user-a", item);

    expect(previous).toMatchObject({ attempt_number: 2, total_score: 74 });
    expect(previous!.items.map((entry) => entry.advice)).toEqual(["Saran 1", "Saran 2", "Saran 3"]);
    expect(previous!.items[0].label).toBe("Bahasa dan sikap");
  });
});

describe("ganti nama", () => {
  const rename = (target: string, title: string, headers?: Record<string, string>) =>
    renameRoute(request("PATCH", { title }, headers), practice(target));

  it("membersihkan dan menyimpan nama", async () => {
    const response = await rename(ROOT, "  Sidang \n akhir  ");
    expect(await response.json()).toEqual({ id: ROOT, title: "Sidang akhir" });
    expect(memory.tables.sessions[0].title).toBe("Sidang akhir");
  });

  it("menolak nama kosong, milik orang lain (AC-26), dan permintaan dari situs lain", async () => {
    expect((await rename(ROOT, "   ")).status).toBe(400);
    expect((await rename(FOREIGN, "x")).status).toBe(404);
    expect((await rename(ROOT, "x", { origin: "https://jahat.example" })).status).toBe(403);
    expect(memory.tables.sessions.at(-1)!.title).toBe("Milik orang lain");
  });
});

describe("ulangi latihan", () => {
  it("menyalin pengaturan dari percobaan pertama dan menautkannya (AC-22)", async () => {
    const response = await createRoute(request("POST", { repeat_of: ROOT }), undefined);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({ practice_id: ROOT, role_id: "dosen", target_duration_sec: 300 });
    const created = memory.tables.sessions.find((row) => row.id === body.id)!;
    expect(created.repeat_of).toBe(ROOT);
  });

  it("menolak pengaturan titipan dan latihan milik orang lain", async () => {
    const tampered = await createRoute(request("POST", { repeat_of: ROOT, role_id: "juri" }), undefined);
    expect(tampered.status).toBe(400);
    expect((await createRoute(request("POST", { repeat_of: FOREIGN }), undefined)).status).toBe(404);
    expect(memory.tables.sessions).toHaveLength(6);
  });
});

describe("nama dari judul slide", () => {
  const submitDeck = (sessionId: string, title: string) =>
    deckRoute(
      request("POST", {
        file_hash: "a".repeat(64),
        slide_count: 1,
        slides: [{ slide_no: 1, title, text: "Isi slide", min_font_size_pt: 24 }],
      }),
      { params: Promise.resolve({ sessionId }) },
    );

  it("diisi pada percobaan pertama, dan tidak ditimpa oleh ulangan", async () => {
    memory.tables.sessions.push(session(id(8), { status: "draft" }), session(id(9), { status: "draft", repeat_of: ROOT }));

    expect((await submitDeck(id(8), "  Alat Pemantau Kolam ")).status).toBe(200);
    expect(memory.tables.sessions.find((row) => row.id === id(8))!.title).toBe("Alat Pemantau Kolam");

    expect((await submitDeck(id(9), "Judul deck baru")).status).toBe(200);
    expect(memory.tables.sessions.find((row) => row.id === id(9))!.title).toBeNull();
    expect(memory.tables.sessions[0].title).toBe("PantauKolam");
  });

  it("memotong nama panjang dan memberi nama cadangan bila kosong", () => {
    expect(cleanTitle("x".repeat(200))).toHaveLength(80);
    expect(cleanTitle("  \u0000 ")).toBeNull();
    expect(practiceName({ title: null, created_at: "2026-11-27T20:00:00Z" }, "Sidang", "Teknik")).toBe(
      "Sidang · Teknik · 28 Nov 2026",
    );
  });
});
