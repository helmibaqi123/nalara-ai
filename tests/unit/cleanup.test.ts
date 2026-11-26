import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET as cleanupRoute } from "@/app/api/v1/internal/cleanup/route";
import { runCleanup } from "@/lib/cleanup";
import { createAdminClient, type AdminClient } from "@/lib/supabase/admin";

import { memoryDb } from "../stubs/memory-db";

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));
const SECRET = "s".repeat(40);
vi.stubEnv("CRON_SECRET", SECRET);

const NOW = Date.parse("2026-11-27T12:00:00.000Z");
const ago = (hours: number) => new Date(NOW - hours * 3_600_000).toISOString();

let memory: ReturnType<typeof memoryDb>;
function setup() {
  const session = (id: string, status: string, hours: number) => ({ id, status, updated_at: ago(hours) });
  memory = memoryDb(
    {
      idempotency_keys: [
        { user_id: "u", key: "lama", created_at: ago(30) },
        { user_id: "u", key: "baru", created_at: ago(1) },
      ],
      recordings: [
        { id: "r1", storage_path: "lama", status: "pending_upload", created_at: ago(30) },
        { id: "r2", storage_path: "baru", status: "pending_upload", created_at: ago(1) },
        { id: "r3", storage_path: "sudah", status: "deleted", created_at: ago(30) },
      ],
      sessions: [
        session("deck", "deck_checked", 30),
        session("baru", "deck_checked", 1),
        session("tanya-lama", "qa_in_progress", 24 * 8),
        session("tanya-aktif", "qa_in_progress", 24 * 8),
        session("tanya-baru", "qa_in_progress", 30),
        session("selesai", "completed", 24 * 30),
      ],
      deck_slides: [{ session_id: "deck", text: "isi", title: "judul" }, { session_id: "selesai", text: "x", title: "y" }],
      transcripts: [{ session_id: "deck" }, { session_id: "selesai" }],
      qa_turns: [
        { session_id: "tanya-lama", answer_text: "jawab", evaluation: {}, updated_at: ago(24 * 8) },
        { session_id: "tanya-aktif", answer_text: "jawab", evaluation: {}, updated_at: ago(2) },
      ],
    },
    { lama: new Uint8Array([1]), baru: new Uint8Array([1]) },
  );
  vi.mocked(createAdminClient).mockReturnValue(memory.db as unknown as AdminClient);
}

const statuses = () => Object.fromEntries(memory.tables.sessions.map((row) => [row.id, row.status]));

beforeEach(() => {
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
  setup();
});

describe("pembersihan", () => {
  it("hanya menghitung pada mode uji", async () => {
    const before = structuredClone(memory.tables);
    const result = await runCleanup(memory.db as unknown as AdminClient, { dryRun: true, now: NOW });

    expect(result).toEqual({ dry_run: true, idempotency_keys: 1, audio_files: 1, abandoned_sessions: 2 });
    expect(memory.tables).toEqual(before);
    expect(memory.storage.size).toBe(2);
  });

  it("membersihkan yang lama saja, dan tanya jawab yang masih aktif dibiarkan", async () => {
    await runCleanup(memory.db as unknown as AdminClient, { dryRun: false, now: NOW });

    expect(memory.tables.idempotency_keys.map((row) => row.key)).toEqual(["baru"]);
    expect([...memory.storage.keys()]).toEqual(["baru"]);
    expect(memory.tables.recordings[0].status).toBe("deleted");
    expect(statuses()).toEqual({
      deck: "abandoned",
      baru: "deck_checked",
      "tanya-lama": "abandoned",
      "tanya-aktif": "qa_in_progress",
      "tanya-baru": "qa_in_progress",
      selesai: "completed",
    });
    expect(memory.tables.deck_slides.map((row) => row.text)).toEqual([null, "x"]);
    expect(memory.tables.transcripts.map((row) => row.session_id)).toEqual(["selesai"]);
    expect(memory.tables.qa_turns.map((row) => row.answer_text)).toEqual([null, "jawab"]);
  });

  it("menolak pemanggil tanpa rahasia yang tepat", async () => {
    const call = (authorization?: string) =>
      cleanupRoute(
        new Request("http://localhost/api/v1/internal/cleanup?dry=1", {
          headers: authorization ? { authorization } : {},
        }),
        undefined,
      );

    expect((await call()).status).toBe(401);
    expect((await call("Bearer salah")).status).toBe(401);
    expect((await call(`Bearer ${SECRET.slice(1)}x`)).status).toBe(401);
    expect(createAdminClient).not.toHaveBeenCalled();
    expect((await call(`Bearer ${SECRET}`)).status).toBe(200);
  });
});
