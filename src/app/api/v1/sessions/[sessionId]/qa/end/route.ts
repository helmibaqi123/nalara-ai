import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http";
import { endQa } from "@/lib/qa";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

export const POST = handleRoute("POST /api/v1/sessions/{id}/qa/end", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const { sessionId } = await params;

  return Response.json(await endQa(createAdminClient(), user.id, sessionId));
});
