// Header Idempotency-Key untuk operasi AI: klik ganda atau koneksi putus tidak memanggil AI dua kali.
import { createHash } from "node:crypto";

import { z } from "zod";

import { AppError } from "@/lib/errors";
import type { AdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/types";

const LOCK_MS = 5 * 60 * 1000;
const UNIQUE_VIOLATION = "23505";

export function idempotencyKey(request: Request): string {
  const result = z.uuid().safeParse(request.headers.get("idempotency-key"));
  if (!result.success) throw new AppError("VALIDATION_ERROR", "Header Idempotency-Key wajib berupa UUID.");
  return result.data;
}

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
}

export async function withIdempotency<T>(
  db: AdminClient,
  request: { userId: string; key: string; endpoint: string; body: unknown },
  run: () => Promise<T>,
): Promise<T> {
  const { userId, key, endpoint } = request;
  const hash = createHash("sha256").update(`${endpoint}\n${JSON.stringify(request.body)}`).digest("hex");
  const lockedUntil = () => new Date(Date.now() + LOCK_MS).toISOString();
  const table = () => db.from("idempotency_keys");

  const created = await table().insert({
    user_id: userId,
    key,
    endpoint,
    request_hash: hash,
    locked_until: lockedUntil(),
  });

  if (created.error) {
    if (created.error.code !== UNIQUE_VIOLATION) check(created.error);

    const existing = await table().select("*").eq("user_id", userId).eq("key", key).maybeSingle();
    check(existing.error);
    const row = existing.data;
    if (!row || row.request_hash !== hash) {
      throw new AppError("IDEMPOTENCY_CONFLICT", "Permintaan bentrok. Muat ulang halaman lalu coba lagi.");
    }
    if (row.response_status !== null) return row.response_body as T;
    if (row.locked_until && Date.parse(row.locked_until) > Date.now()) {
      throw new AppError("INVALID_STATE", "Permintaan yang sama sedang diproses. Tunggu sebentar.");
    }
    check((await table().update({ locked_until: lockedUntil() }).eq("user_id", userId).eq("key", key)).error);
  }

  try {
    const result = await run();
    const saved = await table()
      .update({ response_status: 200, response_body: result as Json, locked_until: null })
      .eq("user_id", userId)
      .eq("key", key);
    check(saved.error);
    return result;
  } catch (error) {
    // Hanya keberhasilan yang disimpan, agar kegagalan bisa dicoba lagi.
    await table().delete().eq("user_id", userId).eq("key", key);
    throw error;
  }
}
