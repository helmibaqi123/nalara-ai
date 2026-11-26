import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { createSession, createSessionSchema, historyQuerySchema, listSessions } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

export const GET = handleRoute("GET /api/v1/sessions", async (request) => {
  const user = await requireUser();
  const query = historyQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));

  return Response.json(await listSessions(createAdminClient(), user.id, query), {
    headers: { "Cache-Control": "no-store" },
  });
});

export const POST = handleRoute("POST /api/v1/sessions", async (request) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const input = createSessionSchema.parse(await readJson(request));

  return Response.json(await createSession(createAdminClient(), user.id, input), { status: 201 });
});
