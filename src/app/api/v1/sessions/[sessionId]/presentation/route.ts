import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { idempotencyKey, withIdempotency } from "@/lib/idempotency";
import { analyzePresentation, presentationSchema } from "@/lib/presentation";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

// Transkripsi dan dua panggilan LLM, masing-masing dengan coba ulang.
export const maxDuration = 300;

export const POST = handleRoute("POST /api/v1/sessions/{id}/presentation", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const key = idempotencyKey(request);
  const { sessionId } = await params;
  const input = presentationSchema.parse(await readJson(request));
  const db = createAdminClient();

  const result = await withIdempotency(
    db,
    { userId: user.id, key, endpoint: `presentation:${sessionId}`, body: input },
    () => analyzePresentation(db, user.id, sessionId, input),
  );
  return Response.json(result);
});
