import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { deckSchema, submitDeck } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

export const POST = handleRoute("POST /api/v1/sessions/{id}/deck", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const { sessionId } = await params;
  const input = deckSchema.parse(await readJson(request));

  return Response.json(await submitDeck(createAdminClient(), user.id, sessionId, input));
});
