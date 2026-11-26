import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http";
import { overrideDeck } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

export const POST = handleRoute("POST /api/v1/sessions/{id}/deck/override", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const { sessionId } = await params;

  return Response.json(await overrideDeck(createAdminClient(), user.id, sessionId));
});
