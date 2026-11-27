import { z } from "zod";

import { sessionModules } from "@/lib/ai/tasks/context";
import { runDeckReview, type DeckReviewResult } from "@/lib/ai/tasks/deck-review";
import { analyzeSlide } from "@/lib/analysis/deck-metrics";
import { CONSENT_KINDS, CONSENT_VERSION } from "@/lib/consent";
import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { ANSWER_MAX_MS } from "@/lib/limits";
import { log } from "@/lib/logger";
import { content, EVENT_TYPE_IDS, readabilityThresholds, ROLE_IDS, THEME_IDS } from "@/lib/modules";
import { cleanTitle } from "@/lib/practice-name";
import { getPractice } from "@/lib/practices";
import type { AdminClient } from "@/lib/supabase/admin";
import type { SessionRow } from "@/lib/supabase/types";
import { hasAiBudget, usageRecorder } from "@/lib/usage";

// Klien admin melewati RLS: setiap query di sini WAJIB memfilter user_id.

const settingsSchema = z.strictObject({
  event_type_id: z.enum(EVENT_TYPE_IDS),
  role_id: z.enum(ROLE_IDS),
  theme_id: z.enum(THEME_IDS),
  target_duration_sec: z.number().int().min(60).max(900).multipleOf(60),
});

// Mengulang latihan hanya mengirim id-nya; pengaturan disalin server dari percobaan pertama (AC-22).
export const createSessionSchema = z.union([settingsSchema, z.strictObject({ repeat_of: z.uuid() })]);

export const deckSchema = z.strictObject({
  file_hash: z.string().regex(/^[a-f0-9]{64}$/),
  slide_count: z.number().int().min(1).max(40),
  slides: z
    .array(
      z.strictObject({
        slide_no: z.number().int().min(1).max(40),
        title: z.string().max(300).nullable(),
        text: z.string().max(5000),
        min_font_size_pt: z.number().positive().max(1000).nullable(),
      }),
    )
    .min(1)
    .max(40),
});

const AUDIO_EXTENSIONS = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg", "audio/wav": "wav" } as const;
// Presentasi, maksimal 8 jawaban, dan beberapa kali rekam ulang.
const MAX_RECORDINGS_PER_SESSION = 30;

const audioFile = {
  mime_type: z.enum(["audio/webm", "audio/mp4", "audio/ogg", "audio/wav"]),
  size_bytes: z.number().int().min(1).max(26_214_400),
  duration_ms: z.number().int().min(1000).max(1_080_000),
};

export const recordingSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("presentation"), ...audioFile }),
  z.strictObject({
    kind: z.literal("answer"),
    qa_turn_id: z.uuid(),
    ...audioFile,
    duration_ms: z.number().int().min(1000).max(ANSWER_MAX_MS),
  }),
]);

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
}

export function publicSession(row: SessionRow) {
  const { id, status, event_type_id, role_id, theme_id, target_duration_sec } = row;
  const { failed_stage, deck_override, total_score, created_at } = row;
  return {
    id, status, event_type_id, role_id, theme_id, target_duration_sec,
    failed_stage, deck_override, total_score, created_at,
    practice_id: row.repeat_of ?? row.id,
  };
}

// Sesi milik orang lain diperlakukan sama dengan sesi yang tidak ada (404).
export async function getOwnedSession(db: AdminClient, userId: string, sessionId: string): Promise<SessionRow> {
  const notFound = new AppError("NOT_FOUND", "Sesi tidak ditemukan.");
  if (!z.uuid().safeParse(sessionId).success) throw notFound;

  const { data, error } = await db.from("sessions").select("*").eq("id", sessionId).eq("user_id", userId).maybeSingle();
  check(error);
  if (!data) throw notFound;
  return data;
}

// Pengaturan percobaan pertama, untuk latihan yang diulang.
async function repeatedSettings(db: AdminClient, userId: string, practiceId: string) {
  const practice = await getPractice(db, userId, practiceId);
  return settingsSchema.parse({
    event_type_id: practice.event_type_id,
    role_id: practice.role_id,
    theme_id: practice.theme_id,
    target_duration_sec: practice.target_duration_sec,
  });
}

export async function createSession(db: AdminClient, userId: string, request: z.infer<typeof createSessionSchema>) {
  const repeatOf = "repeat_of" in request ? request.repeat_of : null;
  const input = "repeat_of" in request ? await repeatedSettings(db, userId, request.repeat_of) : request;
  const eventType = content.eventTypes.find((item) => item.id === input.event_type_id);
  const role = content.roles.find((item) => item.id === input.role_id);
  if (!eventType || !role || !eventType.allowed_roles.includes(role.id)) {
    throw new AppError("VALIDATION_ERROR", "Role ini tidak tersedia untuk jenis acara tersebut.");
  }

  const consents = await db.from("consents").select("kind").eq("user_id", userId).eq("version", CONSENT_VERSION);
  check(consents.error);
  const accepted = new Set((consents.data ?? []).map((row) => row.kind));
  if (!CONSENT_KINDS.every((kind) => accepted.has(kind))) {
    throw new AppError("CONSENT_REQUIRED", "Setujui pemrosesan data terlebih dahulu.");
  }

  const { data, error } = await db.rpc("create_session_with_quota", {
    p_user_id: userId,
    p_event_type_id: input.event_type_id,
    p_role_id: input.role_id,
    p_theme_id: input.theme_id,
    p_target_duration_sec: input.target_duration_sec,
    p_content_version: content.rubric.version,
    p_qa_question_target: role.qa_question_target,
  });
  if (error?.message.includes("QUOTA_EXCEEDED")) {
    throw new AppError("QUOTA_EXCEEDED", "Kuota sesi 24 jam ini sudah habis. Coba lagi nanti.");
  }
  check(error);
  const created = data as SessionRow;
  if (repeatOf) {
    // Kunci gabungan di database menolak penautan ke latihan milik pengguna lain.
    const linked = await db.from("sessions").update({ repeat_of: repeatOf }).eq("id", created.id).eq("user_id", userId);
    check(linked.error);
  }
  return publicSession({ ...created, repeat_of: repeatOf });
}

// Penilaian AI atas deck tidak menghalangi latihan: bila gagal, statusnya "failed" dan pengguna tetap lanjut.
async function reviewDeck(
  db: AdminClient,
  userId: string,
  session: SessionRow,
  slides: z.infer<typeof deckSchema>["slides"],
): Promise<DeckReviewResult | null> {
  if (!(await hasAiBudget(db, userId, session.id, "deck-review"))) return null;
  try {
    return await runDeckReview({
      modules: sessionModules(session),
      slides,
      record: usageRecorder(db, userId, session.id),
    });
  } catch (error) {
    log("warn", "cek deck oleh AI gagal", {
      session_id: session.id,
      code: error instanceof AppError ? error.code : "UNKNOWN",
      error_name: error instanceof Error ? error.name : typeof error,
    });
    return null;
  }
}

export async function submitDeck(db: AdminClient, userId: string, sessionId: string, input: z.infer<typeof deckSchema>) {
  const session = await getOwnedSession(db, userId, sessionId);
  if (session.status !== "draft" && session.status !== "deck_checked") {
    throw new AppError("INVALID_STATE", "Deck tidak bisa diganti pada tahap ini.");
  }

  const numbers = new Set(input.slides.map((slide) => slide.slide_no));
  const complete = input.slides.length === input.slide_count && numbers.size === input.slide_count;
  if (!complete || Math.max(...numbers) !== input.slide_count) {
    throw new AppError("VALIDATION_ERROR", "Nomor slide tidak lengkap.");
  }
  if (input.slides.every((slide) => !slide.text.trim())) {
    throw new AppError("DECK_NO_TEXT", "Deck tidak memiliki teks yang bisa dibaca. Ekspor ulang sebagai PDF teks.");
  }

  const thresholds = readabilityThresholds();
  const metrics = input.slides.map((slide) => analyzeSlide(slide, thresholds));

  const removed = await db.from("deck_slides").delete().eq("session_id", sessionId).eq("user_id", userId);
  check(removed.error);
  const inserted = await db.from("deck_slides").insert(
    input.slides.map((slide, index) => ({
      session_id: sessionId,
      user_id: userId,
      slide_no: slide.slide_no,
      title: slide.title,
      text: slide.text,
      word_count: metrics[index].word_count,
      min_font_size_pt: slide.min_font_size_pt,
      numbers: metrics[index].numbers,
      flags: metrics[index].flags,
    })),
  );
  check(inserted.error);

  // Nama latihan diambil dari judul slide pertama; percobaan ulang tidak menimpanya.
  const firstSlide = input.slides.find((slide) => slide.slide_no === 1);
  const naming = session.repeat_of ? {} : { title: cleanTitle(firstSlide?.title) };
  const updated = await db
    .from("sessions")
    .update({
      status: "deck_checked",
      deck_file_hash: input.file_hash,
      deck_slide_count: input.slide_count,
      deck_override: false,
      ...naming,
    })
    .eq("id", sessionId)
    .eq("user_id", userId)
    .eq("status", session.status);
  check(updated.error);

  const review = await reviewDeck(db, userId, session, input.slides);
  const saved = await db.from("deck_reviews").upsert({
    session_id: sessionId,
    user_id: userId,
    status: review ? "done" : "failed",
    relevance: review?.relevance ?? null,
    relevance_reason: review?.relevance_reason ?? null,
    structure_items: review?.structure_items ?? null,
    llm_meta: review?.meta ?? null,
  });
  check(saved.error);

  return {
    status: review ? ("done" as const) : ("failed" as const),
    relevance: review?.relevance ?? null,
    relevance_reason: review?.relevance_reason ?? null,
    slides: metrics,
    structure_items: (review?.structure_items ?? []).map(({ id, label, pass, slide_no, note }) => ({
      id,
      label,
      pass,
      slide_no,
      note,
    })),
  };
}

async function deckRelevance(db: AdminClient, userId: string, sessionId: string) {
  const review = await db
    .from("deck_reviews")
    .select("relevance")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();
  check(review.error);
  return review.data?.relevance ?? null;
}

// "Tetap lanjut" walau deck dinilai tidak sesuai (AC-8).
export async function overrideDeck(db: AdminClient, userId: string, sessionId: string) {
  const session = await getOwnedSession(db, userId, sessionId);
  if (session.status !== "deck_checked" || (await deckRelevance(db, userId, sessionId)) !== "tidak") {
    throw new AppError("INVALID_STATE", "Konfirmasi ini tidak diperlukan pada tahap sekarang.");
  }

  const updated = await db.from("sessions").update({ deck_override: true }).eq("id", sessionId).eq("user_id", userId);
  check(updated.error);
  return publicSession({ ...session, deck_override: true });
}

// Rekaman jawaban hanya untuk pertanyaan milik sesi ini yang masih menunggu jawaban.
async function assertOpenQuestion(db: AdminClient, userId: string, session: SessionRow, turnId: string) {
  const turn = await db
    .from("qa_turns")
    .select("status")
    .eq("id", turnId)
    .eq("session_id", session.id)
    .eq("user_id", userId)
    .maybeSingle();
  check(turn.error);
  if (!turn.data) throw new AppError("NOT_FOUND", "Pertanyaan tidak ditemukan.");
  if (session.status !== "qa_in_progress" || turn.data.status !== "asked") {
    throw new AppError("INVALID_STATE", "Pertanyaan ini sudah tidak menerima jawaban.");
  }
}

export async function createRecordingUpload(
  db: AdminClient,
  userId: string,
  sessionId: string,
  input: z.infer<typeof recordingSchema>,
) {
  const session = await getOwnedSession(db, userId, sessionId);
  if (input.kind === "answer") {
    await assertOpenQuestion(db, userId, session, input.qa_turn_id);
  } else {
    // Setelah analisis gagal, pengguna boleh merekam ulang.
    const retrying = session.status === "failed" && session.failed_stage === "presentation";
    if (session.status !== "deck_checked" && !retrying) {
      throw new AppError("INVALID_STATE", "Periksa deck terlebih dahulu sebelum presentasi.");
    }
    if (!session.deck_override && (await deckRelevance(db, userId, sessionId)) === "tidak") {
      throw new AppError("INVALID_STATE", "Deck dinilai tidak sesuai. Ganti deck atau pilih tetap lanjut.");
    }
  }

  const existing = await db.from("recordings").select("id").eq("session_id", sessionId).eq("user_id", userId);
  check(existing.error);
  if ((existing.data?.length ?? 0) >= MAX_RECORDINGS_PER_SESSION) {
    throw new AppError("QUOTA_EXCEEDED", "Terlalu banyak unggahan untuk sesi ini. Buat sesi baru.");
  }

  // Path ditentukan server, sehingga pengguna tidak bisa menulis ke folder orang lain.
  const recordingId = crypto.randomUUID();
  const path = `${userId}/${sessionId}/${recordingId}.${AUDIO_EXTENSIONS[input.mime_type]}`;
  const signed = await db.storage.from(getEnv().SUPABASE_AUDIO_BUCKET).createSignedUploadUrl(path);
  check(signed.error);
  if (!signed.data) throw new AppError("INTERNAL", "Tautan unggah tidak bisa dibuat.");

  const inserted = await db.from("recordings").insert({
    id: recordingId,
    session_id: sessionId,
    user_id: userId,
    kind: input.kind,
    qa_turn_id: input.kind === "answer" ? input.qa_turn_id : null,
    storage_path: path,
    mime_type: input.mime_type,
    size_bytes: input.size_bytes,
    duration_ms: input.duration_ms,
  });
  check(inserted.error);

  return { recording_id: recordingId, path, upload_url: signed.data.signedUrl, token: signed.data.token };
}
