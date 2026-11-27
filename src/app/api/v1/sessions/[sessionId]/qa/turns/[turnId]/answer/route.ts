import { z } from "zod";

import { requireUser } from "@/lib/auth";
import { AppError, handleRoute } from "@/lib/errors";
import { assertSameOrigin, readJson } from "@/lib/http";
import { idempotencyKey, withIdempotency } from "@/lib/idempotency";
import { answerSchema, submitAnswer } from "@/lib/qa";
import { createAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ sessionId: string; turnId: string }> };

export const maxDuration = 120;

export const POST = handleRoute(
  "POST /api/v1/sessions/{id}/qa/turns/{turnId}/answer",
  async (request, { params }: Context) => {
    assertSameOrigin(request);
    const user = await requireUser();
    const key = idempotencyKey(request);
    const { sessionId, turnId } = await params;
    if (!z.uuid().safeParse(turnId).success) throw new AppError("NOT_FOUND", "Pertanyaan tidak ditemukan.");
    const input = answerSchema.parse(await readJson(request));
    const db = createAdminClient();

    const result = await withIdempotency(
      db,
      { userId: user.id, key, endpoint: `answer:${sessionId}:${turnId}`, body: input },
      () => submitAnswer(db, user.id, sessionId, turnId, input),
    );
    return Response.json(result);
  },
);
