import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { listPractices } from "@/lib/practices";
import { createAdminClient } from "@/lib/supabase/admin";

export const GET = handleRoute("GET /api/v1/practices", async () => {
  const user = await requireUser();

  return Response.json(
    { items: await listPractices(createAdminClient(), user.id) },
    { headers: { "Cache-Control": "no-store" } },
  );
});
