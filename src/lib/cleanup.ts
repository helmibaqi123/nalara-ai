// Pembersihan harian data sementara. Berjalan lintas pengguna; hanya dipanggil cron.
import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";
import type { AdminClient } from "@/lib/supabase/admin";

const HOUR = 3_600_000;
// Respons tersimpan, audio yang tertinggal, dan sesi yang tidak sampai tanya jawab.
export const SHORT_MS = 24 * HOUR;
// Tanya jawab yang belum selesai diberi waktu lebih lama karena masih bisa dilanjutkan dari riwayat.
export const QA_MS = 7 * 24 * HOUR;
const BATCH = 500;

const BEFORE_QA = ["draft", "deck_checked", "analyzing_presentation", "failed"] as const;
const IN_QA = ["qa_in_progress", "scoring"] as const;

export type CleanupResult = { dry_run: boolean; idempotency_keys: number; audio_files: number; abandoned_sessions: number };

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Pembersihan gagal.");
}

async function cleanKeys(db: AdminClient, cutoff: string, dryRun: boolean): Promise<number> {
  const old = await db.from("idempotency_keys").select("key").lt("created_at", cutoff).limit(BATCH);
  check(old.error);
  const count = old.data?.length ?? 0;
  // Dihapus berdasarkan umur: kunci hanya unik per pengguna.
  if (!dryRun && count) check((await db.from("idempotency_keys").delete().lt("created_at", cutoff)).error);
  return count;
}

// Audio seharusnya sudah terhapus setelah transkripsi; ini menyapu yang tertinggal.
async function cleanAudio(db: AdminClient, cutoff: string, now: string, dryRun: boolean): Promise<number> {
  const left = await db
    .from("recordings")
    .select("id, storage_path")
    .in("status", ["pending_upload", "uploaded", "transcribed", "failed"])
    .lt("created_at", cutoff)
    .limit(BATCH);
  check(left.error);
  const rows = left.data ?? [];
  if (dryRun || rows.length === 0) return rows.length;

  const removed = await db.storage.from(getEnv().SUPABASE_AUDIO_BUCKET).remove(rows.map((row) => row.storage_path));
  check(removed.error);
  const ids = rows.map((row) => row.id);
  check((await db.from("recordings").update({ status: "deleted", deleted_at: now }).in("id", ids)).error);
  return rows.length;
}

async function staleSessions(db: AdminClient, now: number): Promise<string[]> {
  const [early, late] = await Promise.all([
    db.from("sessions").select("id").in("status", [...BEFORE_QA])
      .lt("updated_at", new Date(now - SHORT_MS).toISOString()).limit(BATCH),
    db.from("sessions").select("id").in("status", [...IN_QA])
      .lt("updated_at", new Date(now - QA_MS).toISOString()).limit(BATCH),
  ]);
  check(early.error);
  check(late.error);

  // Menjawab hanya mengubah qa_turns, jadi aktivitas terbaru di sana juga diperhitungkan.
  const candidates = (late.data ?? []).map((row) => row.id);
  let active = new Set<string>();
  if (candidates.length) {
    const cutoff = new Date(now - QA_MS).toISOString();
    const recent = await db.from("qa_turns").select("session_id, updated_at").in("session_id", candidates);
    check(recent.error);
    active = new Set((recent.data ?? []).filter((turn) => turn.updated_at >= cutoff).map((turn) => turn.session_id));
  }
  return [...(early.data ?? []).map((row) => row.id), ...candidates.filter((id) => !active.has(id))];
}

// Sesi ditinggalkan: isinya dikosongkan. Baris sesi dipertahankan agar latihan terkait tidak ikut terhapus.
async function abandon(db: AdminClient, ids: string[]): Promise<void> {
  check((await db.from("deck_slides").update({ text: null, title: null }).in("session_id", ids)).error);
  check((await db.from("transcripts").delete().in("session_id", ids)).error);
  check((await db.from("qa_turns").update({ answer_text: null, evaluation: null }).in("session_id", ids)).error);
  check((await db.from("sessions").update({ status: "abandoned" }).in("id", ids)).error);
}

export async function runCleanup(db: AdminClient, options: { dryRun: boolean; now?: number }): Promise<CleanupResult> {
  const now = options.now ?? Date.now();
  const cutoff = new Date(now - SHORT_MS).toISOString();

  const keys = await cleanKeys(db, cutoff, options.dryRun);
  const audio = await cleanAudio(db, cutoff, new Date(now).toISOString(), options.dryRun);
  const stale = await staleSessions(db, now);
  if (!options.dryRun && stale.length) await abandon(db, stale);

  const result = { dry_run: options.dryRun, idempotency_keys: keys, audio_files: audio, abandoned_sessions: stale.length };
  log("info", "pembersihan selesai", { route: "cleanup", status: 200 });
  return result;
}
