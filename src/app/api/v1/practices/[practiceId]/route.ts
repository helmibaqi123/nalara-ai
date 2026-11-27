import { requireUser } from "@/lib/auth";
import { deletePractice } from "@/lib/deletion";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { getPractice, renamePractice, renameSchema } from "@/lib/practices";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ practiceId: string }> };

export const GET = handleRoute("GET /api/v1/practices/{id}", async (_request, { params }: Context) => {
  const user = await requireUser();
  const { practiceId } = await params;

  return Response.json(await getPractice(createAdminClient(), user.id, practiceId), {
    headers: { "Cache-Control": "no-store" },
  });
});

export const DELETE = handleRoute("DELETE /api/v1/practices/{id}", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const { practiceId } = await params;
  await deletePractice(createAdminClient(), user.id, practiceId);

  return new Response(null, { status: 204 });
});

export const PATCH = handleRoute("PATCH /api/v1/practices/{id}", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const { practiceId } = await params;
  const { title } = renameSchema.parse(await readJson(request));

  return Response.json(await renamePractice(createAdminClient(), user.id, practiceId, title));
});
