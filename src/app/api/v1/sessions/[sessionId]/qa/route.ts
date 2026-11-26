import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { getQaState } from "@/lib/qa";
import { getOwnedSession } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

export const GET = handleRoute("GET /api/v1/sessions/{id}/qa", async (_request, { params }: Context) => {
  const user = await requireUser();
  const { sessionId } = await params;
  const db = createAdminClient();
  const session = await getOwnedSession(db, user.id, sessionId);

  return Response.json(await getQaState(db, user.id, session), { headers: { "Cache-Control": "no-store" } });
});
