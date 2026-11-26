import { getEnv } from "@/lib/env";
import { handleRoute } from "@/lib/errors";

export const GET = handleRoute("GET /api/v1/health", () => {
  getEnv(); // gagal keras bila ada environment variable yang salah format

  return Response.json({
    status: "ok",
    // Pengecekan database ditambahkan di langkah 3.
    db: "not_configured",
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "lokal",
  });
});
