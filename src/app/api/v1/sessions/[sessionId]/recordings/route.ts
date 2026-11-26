import { requireUser } from "@/lib/auth";
import { handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { createRecordingUpload, recordingSchema } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string }> };

export const POST = handleRoute("POST /api/v1/sessions/{id}/recordings", async (request, { params }: Context) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const { sessionId } = await params;
  const input = recordingSchema.parse(await readJson(request));

  return Response.json(await createRecordingUpload(createAdminClient(), user.id, sessionId, input), { status: 201 });
});
