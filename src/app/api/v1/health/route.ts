import { handleRoute } from "@/lib/errors";
import { checkDatabase } from "@/lib/health";

export const GET = handleRoute("GET /api/v1/health", async () => {
  const db = await checkDatabase();

  return Response.json({
    status: db === "error" ? "degraded" : "ok",
    db,
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "lokal",
  });
});
