// Hapus latihan dan hapus akun. Tidak bisa dibatalkan.
// File di storage dihapus lebih dulu; bila gagal, baris data dibiarkan agar bisa dicoba lagi.
// Klien admin melewati RLS: setiap query di sini WAJIB memfilter user_id.
import { z } from "zod";

import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";
import { getPracticeRoot } from "@/lib/practices";
import type { AdminClient } from "@/lib/supabase/admin";

export const deleteAccountSchema = z.strictObject({ confirm: z.literal("HAPUS") });

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa dihapus. Coba lagi.");
}

async function removeFiles(db: AdminClient, recordings: { storage_path: string; status: string }[]) {
  const paths = recordings.filter((item) => item.status !== "deleted").map((item) => item.storage_path);
  if (paths.length === 0) return;
  const removed = await db.storage.from(getEnv().SUPABASE_AUDIO_BUCKET).remove(paths);
  check(removed.error);
}

export async function deletePractice(db: AdminClient, userId: string, practiceId: string): Promise<void> {
  const root = await getPracticeRoot(db, userId, practiceId);
  const repeats = await db.from("sessions").select("id").eq("repeat_of", root.id).eq("user_id", userId);
  check(repeats.error);
  const ids = [root.id, ...(repeats.data ?? []).map((row) => row.id)];

  const recordings = await db.from("recordings").select("storage_path, status").eq("user_id", userId).in("session_id", ids);
  check(recordings.error);
  await removeFiles(db, recordings.data ?? []);

  // Menghapus percobaan pertama menghapus semua ulangan dan turunannya (cascade).
  // Catatan pemakaian tetap ada, sehingga kuota harian tidak kembali.
  check((await db.from("sessions").delete().eq("id", root.id).eq("user_id", userId)).error);
  // Respons tersimpan bisa memuat isi latihan yang dihapus.
  check((await db.from("idempotency_keys").delete().eq("user_id", userId)).error);
}

export async function deleteAccount(db: AdminClient, userId: string): Promise<void> {
  const recordings = await db.from("recordings").select("storage_path, status").eq("user_id", userId);
  check(recordings.error);
  await removeFiles(db, recordings.data ?? []);

  // Menghapus akun di Auth menghapus profil dan seluruh data turunannya (cascade).
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error) log("error", "hapus akun gagal", { code: "DELETE_USER" });
  check(error);
}
