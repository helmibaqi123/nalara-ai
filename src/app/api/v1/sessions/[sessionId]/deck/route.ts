import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { idempotencyKey, withIdempotency } from "@/lib/idempotency";
import { deckSchema, submitDeck } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

// Termasuk waktu penilaian AI.
export const maxDuration = 90;

export const POST = handleRoute("POST /api/v1/sessions/{id}/deck", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const key = idempotencyKey(request);
  const { sessionId } = await params;
  const input = deckSchema.parse(await readJson(request));
  const db = createAdminClient();

  const result = await withIdempotency(
    db,
    { userId: user.id, key, endpoint: `deck:${sessionId}`, body: input },
    () => submitDeck(db, user.id, sessionId, input),
  );
  return Response.json(result);
});
