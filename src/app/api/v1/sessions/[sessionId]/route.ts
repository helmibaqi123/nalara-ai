import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { getOwnedSession, publicSession } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

export const GET = handleRoute("GET /api/v1/sessions/{id}", async (_request, { params }: Context) => {
  const user = await requireUser();
  const { sessionId } = await params;
  const session = await getOwnedSession(createAdminClient(), user.id, sessionId);

  return Response.json(publicSession(session), { headers: { "Cache-Control": "no-store" } });
});
