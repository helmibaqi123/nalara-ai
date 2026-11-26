import { requireUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { deleteAccount, deleteAccountSchema } from "@/lib/deletion";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { getMe } from "@/lib/me";
import { createAdminClient } from "@/lib/supabase/admin";

export const GET = handleRoute("GET /api/v1/me", async () => {
  const user = await requireUser();
  const me = await getMe(createAdminClient(), user, CONSENT_VERSION);

  return Response.json(me, { headers: { "Cache-Control": "no-store" } });
});

export const DELETE = handleRoute("DELETE /api/v1/me", async (request) => {
  assertSameOrigin(request);
  const user = await requireUser();
  deleteAccountSchema.parse(await readJson(request));
  await deleteAccount(createAdminClient(), user.id);

  return new Response(null, { status: 204 });
});
