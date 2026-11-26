import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { createSession, createSessionSchema } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

export const POST = handleRoute("POST /api/v1/sessions", async (request) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const input = createSessionSchema.parse(await readJson(request));

  return Response.json(await createSession(createAdminClient(), user.id, input), { status: 201 });
});
