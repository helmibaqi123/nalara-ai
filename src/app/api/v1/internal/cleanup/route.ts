// Dipanggil Vercel Cron (GET, header Authorization: Bearer CRON_SECRET). Bukan untuk pengguna.
import { timingSafeEqual } from "node:crypto";

import { runCleanup } from "@/lib/cleanup";
import { getEnv } from "@/lib/env";
import { AppError, handleRoute } from "@/lib/errors";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

function authorized(request: Request): boolean {
  const secret = getEnv().CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export const GET = handleRoute("GET /api/v1/internal/cleanup", async (request) => {
  if (!authorized(request)) throw new AppError("UNAUTHENTICATED", "Tidak diizinkan.");
  // ?dry=1 hanya menghitung, tanpa mengubah apa pun.
  const dryRun = new URL(request.url).searchParams.get("dry") === "1";

  return Response.json(await runCleanup(createAdminClient(), { dryRun }), { headers: { "Cache-Control": "no-store" } });
});
