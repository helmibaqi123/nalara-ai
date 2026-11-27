import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http";
import { idempotencyKey, withIdempotency } from "@/lib/idempotency";
import { generateReport, getReport } from "@/lib/report";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

export const maxDuration = 120;

const noStore = { headers: { "Cache-Control": "no-store" } };

export const GET = handleRoute("GET /api/v1/sessions/{id}/report", async (_request, { params }: Context) => {
  const user = await requireUser();
  const { sessionId } = await params;

  return Response.json(await getReport(createAdminClient(), user.id, sessionId), noStore);
});

export const POST = handleRoute("POST /api/v1/sessions/{id}/report", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const key = idempotencyKey(request);
  const { sessionId } = await params;
  const db = createAdminClient();

  const report = await withIdempotency(db, { userId: user.id, key, endpoint: `report:${sessionId}`, body: {} }, () =>
    generateReport(db, user.id, sessionId),
  );
  return Response.json(report, noStore);
});
