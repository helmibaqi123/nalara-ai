// Mengambil rekaman sementara dari storage dan menghapusnya setelah ditranskripsi (AC-13).
// Pemanggil WAJIB sudah memastikan baris rekaman milik pengguna.
import { matchesAudioType } from "@/lib/analysis/audio-format";
import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";
import type { AdminClient } from "@/lib/supabase/admin";

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

export type StoredRecording = { id: string; storage_path: string; mime_type: string };

export const audioMissing = () => new AppError("AUDIO_MISSING", "Rekaman tidak ditemukan. Unggah atau rekam ulang.");

const bucket = (db: AdminClient) => db.storage.from(getEnv().SUPABASE_AUDIO_BUCKET);

export async function downloadAudio(db: AdminClient, recording: StoredRecording): Promise<Blob> {
  const file = await bucket(db).download(recording.storage_path);
  if (file.error || !file.data) throw audioMissing();

  const header = new Uint8Array(await file.data.slice(0, 16).arrayBuffer());
  if (file.data.size > MAX_AUDIO_BYTES || !matchesAudioType(header, recording.mime_type)) {
    await bucket(db).remove([recording.storage_path]);
    throw new AppError("VALIDATION_ERROR", "File rekaman tidak valid. Rekam ulang.");
  }
  return new Blob([file.data], { type: recording.mime_type });
}

export async function removeAudio(
  db: AdminClient,
  userId: string,
  sessionId: string,
  recording: StoredRecording,
  status: "deleted" | "failed",
): Promise<void> {
  const removed = await bucket(db).remove([recording.storage_path]);
  // Bila penghapusan gagal, status "transcribed" menandai file untuk dibersihkan cron.
  const update = removed.error ? { status: "transcribed" as const } : { status, deleted_at: new Date().toISOString() };
  if (removed.error) log("error", "audio belum terhapus", { session_id: sessionId, code: "AUDIO_DELETE" });

  const saved = await db.from("recordings").update(update).eq("id", recording.id).eq("user_id", userId);
  if (saved.error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
}
