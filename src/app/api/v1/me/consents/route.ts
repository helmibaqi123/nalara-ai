import { z } from "zod";

import { requireUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { AppError, handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { getMe, recordConsent } from "@/lib/me";
import { createAdminClient } from "@/lib/supabase/admin";

const bodySchema = z.strictObject({
  age_18: z.literal(true),
  data_processing: z.literal(true),
  version: z.string().min(1).max(40),
});

export const POST = handleRoute("POST /api/v1/me/consents", async (request) => {
  assertSameOrigin(request);
  const user = await requireUser();
  const body = bodySchema.parse(await readJson(request));

  if (body.version !== CONSENT_VERSION) {
    throw new AppError("VALIDATION_ERROR", "Isi persetujuan sudah berubah. Muat ulang halaman.");
  }

  const db = createAdminClient();
  await recordConsent(db, user.id, body.version);

  return Response.json(await getMe(db, user, CONSENT_VERSION), {
    headers: { "Cache-Control": "no-store" },
  });
});
