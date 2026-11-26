import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST as createRoute } from "@/app/api/v1/sessions/route";
import { GET as getRoute } from "@/app/api/v1/sessions/[sessionId]/route";
import { POST as deckRoute } from "@/app/api/v1/sessions/[sessionId]/deck/route";
import { POST as recordingRoute } from "@/app/api/v1/sessions/[sessionId]/recordings/route";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

vi.mock("@/lib/auth", () => ({ requireUser: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));

type Query = { table: string; action: string; filters: [string, unknown][]; values?: unknown };
type Options = { rows?: Record<string, unknown[]>; rpcError?: string };

const SESSION_ID = "11111111-1111-4111-8111-111111111111";
const session = (status = "draft") => ({
  id: SESSION_ID,
  user_id: "user-a",
  status,
  event_type_id: "kelas",
  role_id: "dosen",
  theme_id: "teknik",
  target_duration_sec: 300,
  failed_stage: null,
  deck_override: false,
  total_score: null,
  created_at: "2026-11-27T00:00:00Z",
});
const consents = [{ kind: "age_18" }, { kind: "data_processing" }];

function fakeDb({ rows = {}, rpcError }: Options = {}) {
  const queries: Query[] = [];
  const rpc = vi.fn(async () =>
    rpcError ? { data: null, error: { message: rpcError } } : { data: session(), error: null },
  );
  const signedPaths: string[] = [];

  const db = {
    rpc,
    storage: {
      from: () => ({
        createSignedUploadUrl: async (path: string) => {
          signedPaths.push(path);
          return { data: { signedUrl: "https://upload.example", token: "token-uji" }, error: null };
        },
      }),
    },
    from(table: string) {
      const query: Query = { table, action: "select", filters: [] };
      queries.push(query);
      const write = (action: string) => (values?: unknown) => {
        query.action = action;
        query.values = values;
        return chain;
      };
      const chain = {
        select: () => chain,
        insert: write("insert"),
        update: write("update"),
        upsert: write("upsert"),
        delete: write("delete"),
        eq(column: string, value: unknown) {
          query.filters.push([column, value]);
          return chain;
        },
        // Meniru database: filter id dan user_id benar-benar diterapkan.
        maybeSingle: async () => ({
          data:
            (rows[table] ?? []).find((row) =>
              query.filters.every(([column, value]) => (row as Record<string, unknown>)[column] === value),
            ) ?? null,
          error: null,
        }),
        then: (resolve: (value: unknown) => void) => resolve({ data: rows[table] ?? [], error: null }),
      };
      return chain;
    },
  };
  vi.mocked(createAdminClient).mockReturnValue(db as unknown as ReturnType<typeof createAdminClient>);
  return { queries, rpc, signedPaths };
}

const post = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": "22222222-2222-4222-8222-222222222222" },
    body: JSON.stringify(body),
  });
const context = { params: Promise.resolve({ sessionId: SESSION_ID }) };

const newSession = { event_type_id: "kelas", role_id: "dosen", theme_id: "teknik", target_duration_sec: 300 };
const slide = (slide_no: number, text = "Isi slide") => ({ slide_no, title: null, text, min_font_size_pt: 24 });
const deck = { file_hash: "a".repeat(64), slide_count: 2, slides: [slide(1), slide(2)] };
const recording = { kind: "presentation", mime_type: "audio/webm", size_bytes: 1000, duration_ms: 5000 };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
  vi.mocked(requireUser).mockResolvedValue({ id: "user-a", email: "a@example.invalid" });
});

describe("POST /api/v1/sessions", () => {
  it("membuat sesi lewat fungsi kuota atas nama pengguna", async () => {
    const { rpc } = fakeDb({ rows: { consents } });
    const response = await createRoute(post(newSession), undefined);

    expect(response.status).toBe(201);
    expect(rpc).toHaveBeenCalledWith("create_session_with_quota", expect.objectContaining({ p_user_id: "user-a" }));
  });

  it.each([
    ["role tidak cocok dengan acara (AC-3)", { ...newSession, event_type_id: "sidang", role_id: "juri" }],
    ["durasi lebih dari 15 menit (AC-4)", { ...newSession, target_duration_sec: 960 }],
    ["durasi bukan menit bulat (AC-4)", { ...newSession, target_duration_sec: 90 }],
    ["field tambahan", { ...newSession, user_id: "user-b" }],
  ])("menolak %s", async (_label, body) => {
    const { rpc } = fakeDb({ rows: { consents } });
    const response = await createRoute(post(body), undefined);
    expect(response.status).toBe(400);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("menolak tanpa persetujuan (AC-2)", async () => {
    const { rpc } = fakeDb({ rows: { consents: [] } });
    expect((await createRoute(post(newSession), undefined)).status).toBe(403);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("menjawab 429 saat kuota habis (AC-6)", async () => {
    fakeDb({ rows: { consents }, rpcError: "QUOTA_EXCEEDED" });
    expect((await createRoute(post(newSession), undefined)).status).toBe(429);
  });
});

describe("kepemilikan sesi (AC-20)", () => {
  it("menjawab 404 untuk sesi milik orang lain pada semua endpoint", async () => {
    fakeDb({ rows: { sessions: [{ ...session("deck_checked"), user_id: "user-b" }] } });
    expect((await getRoute(new Request("http://localhost/api"), context)).status).toBe(404);
    expect((await deckRoute(post(deck), context)).status).toBe(404);
    expect((await recordingRoute(post(recording), context)).status).toBe(404);
  });
});

describe("POST deck", () => {
  it("menyimpan metrik per slide dengan user_id pemilik", async () => {
    const { queries } = fakeDb({ rows: { sessions: [session()] } });
    const response = await deckRoute(post(deck), context);

    expect(response.status).toBe(200);
    const inserted = queries.find((q) => q.table === "deck_slides" && q.action === "insert");
    expect(inserted?.values).toEqual([
      expect.objectContaining({ user_id: "user-a", slide_no: 1, word_count: 2 }),
      expect.objectContaining({ user_id: "user-a", slide_no: 2 }),
    ]);
    for (const query of queries.filter((q) => q.action === "delete" || q.action === "update")) {
      expect(query.filters).toContainEqual(["user_id", "user-a"]);
    }
  });

  it("menolak deck tanpa teks (AC-5)", async () => {
    fakeDb({ rows: { sessions: [session()] } });
    const empty = { ...deck, slides: [slide(1, " "), slide(2, "")] };
    expect((await deckRoute(post(empty), context)).status).toBe(422);
  });

  it("menolak nomor slide ganda", async () => {
    fakeDb({ rows: { sessions: [session()] } });
    const duplicate = { ...deck, slides: [slide(1), slide(1)] };
    expect((await deckRoute(post(duplicate), context)).status).toBe(400);
  });
});

describe("POST recordings", () => {
  it("menentukan path di server, di dalam folder pemilik", async () => {
    const { signedPaths } = fakeDb({ rows: { sessions: [session("deck_checked")] } });
    const response = await recordingRoute(post(recording), context);

    expect(response.status).toBe(201);
    expect(signedPaths[0]).toMatch(new RegExp(`^user-a/${SESSION_ID}/[0-9a-f-]{36}\\.webm$`));
  });

  it("menolak sebelum deck diperiksa", async () => {
    fakeDb({ rows: { sessions: [session("draft")] } });
    expect((await recordingRoute(post(recording), context)).status).toBe(409);
  });
});
