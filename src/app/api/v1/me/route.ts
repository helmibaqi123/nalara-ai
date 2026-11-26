import { requireUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { handleRoute } from "@/lib/errors";
import { getMe } from "@/lib/me";
import { createAdminClient } from "@/lib/supabase/admin";

export const GET = handleRoute("GET /api/v1/me", async () => {
  const user = await requireUser();
  const me = await getMe(createAdminClient(), user, CONSENT_VERSION);

  return Response.json(me, { headers: { "Cache-Control": "no-store" } });
});
