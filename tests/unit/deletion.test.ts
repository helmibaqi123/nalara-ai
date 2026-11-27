import { beforeEach, describe, expect, it, vi } from "vitest";

import { DELETE as deleteAccountRoute } from "@/app/api/v1/me/route";
import { DELETE as deletePracticeRoute } from "@/app/api/v1/practices/[practiceId]/route";
import { requireUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { createAdminClient, type AdminClient } from "@/lib/supabase/admin";

import { memoryDb } from "../stubs/memory-db";

vi.mock("@/lib/auth", () => ({ requireUser: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));

const id = (n: number) => `${String(n).repeat(8)}-1111-4111-8111-111111111111`;
const ROOT = id(1);
const REPEAT = id(2);
const OTHER = id(3);
const FOREIGN = id(4);
const bytes = new Uint8Array([1]);

const session = (sessionId: string, user_id: string, repeat_of: string | null = null) => ({
  id: sessionId,
  user_id,
  repeat_of,
  title: null,
  status: "completed",
});
const recording = (session_id: string, path: string, status = "pending_upload") => ({
  session_id,
  user_id: "user-a",
  storage_path: path,
  status,
});

let memory: ReturnType<typeof memoryDb>;
const deleteUser = vi.fn(async (): Promise<{ error: { message: string } | null }> => ({ error: null }));

function setup() {
  memory = memoryDb(
    {
      sessions: [session(ROOT, "user-a"), session(REPEAT, "user-a", ROOT), session(OTHER, "user-a"), session(FOREIGN, "user-b")],
      recordings: [recording(ROOT, "a/1", "deleted"), recording(REPEAT, "a/2"), recording(OTHER, "a/3")],
      reports: [{ session_id: REPEAT, user_id: "user-a" }],
      idempotency_keys: [{ user_id: "user-a", key: id(9) }, { user_id: "user-b", key: id(8) }],
    },
    { "a/2": bytes, "a/3": bytes },
  );
  Object.assign(memory.db, { auth: { admin: { deleteUser } } });
  vi.mocked(createAdminClient).mockReturnValue(memory.db as unknown as AdminClient);
}

const request = (body?: object, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api", {
    method: "DELETE",
    headers: { "Content-Type": "application/json", ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
const removePractice = (practiceId: string, headers?: Record<string, string>) =>
  deletePracticeRoute(request(undefined, headers), { params: Promise.resolve({ practiceId }) });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
  vi.mocked(requireUser).mockResolvedValue({ id: "user-a", email: "a@example.invalid" });
  setup();
});

describe("hapus latihan (AC-25, 26)", () => {
  it("menghapus semua percobaan, filenya, dan respons tersimpan, tanpa menyentuh yang lain", async () => {
    expect((await removePractice(ROOT)).status).toBe(204);

    expect(memory.tables.sessions.map((row) => row.id)).toEqual([OTHER, FOREIGN]);
    expect(memory.tables.reports).toEqual([]);
    expect([...memory.storage.keys()]).toEqual(["a/3"]);
    expect(memory.tables.idempotency_keys.map((row) => row.user_id)).toEqual(["user-b"]);
  });

  it("menolak milik orang lain, id percobaan ulang, dan permintaan dari situs lain", async () => {
    expect((await removePractice(FOREIGN)).status).toBe(404);
    expect((await removePractice(REPEAT)).status).toBe(404);
    expect((await removePractice(ROOT, { origin: "https://jahat.example" })).status).toBe(403);
    expect(memory.tables.sessions).toHaveLength(4);
  });
});

describe("hapus akun", () => {
  it("menghapus file tersisa lalu akunnya", async () => {
    expect((await deleteAccountRoute(request({ confirm: "HAPUS" }), undefined)).status).toBe(204);

    expect(memory.storage.size).toBe(0);
    expect(deleteUser).toHaveBeenCalledWith("user-a");
  });

  it("menolak tanpa konfirmasi persis, tanpa login, atau dari situs lain", async () => {
    expect((await deleteAccountRoute(request({ confirm: "hapus" }), undefined)).status).toBe(400);
    expect((await deleteAccountRoute(request({ confirm: "HAPUS" }, { origin: "https://jahat.example" }), undefined)).status).toBe(403);
    vi.mocked(requireUser).mockRejectedValueOnce(new AppError("UNAUTHENTICATED", "Silakan masuk."));
    expect((await deleteAccountRoute(request({ confirm: "HAPUS" }), undefined)).status).toBe(401);
    expect(deleteUser).not.toHaveBeenCalled();
    expect(memory.storage.size).toBe(2);
  });

  it("tidak menghapus akun bila file gagal dihapus", async () => {
    Object.assign(memory.db, {
      storage: { from: () => ({ remove: async () => ({ data: null, error: { message: "gagal" } }) }) },
    });
    expect((await deleteAccountRoute(request({ confirm: "HAPUS" }), undefined)).status).toBe(500);
    expect(deleteUser).not.toHaveBeenCalled();
  });
});
