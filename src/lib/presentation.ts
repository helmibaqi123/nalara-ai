// Alur analisis presentasi: transkripsi -> hapus audio -> metrik -> tinjauan -> pertanyaan pertama.
// Setiap tahap yang sudah berhasil disimpan, sehingga percobaan ulang tidak mengulang dari awal.
// Klien admin melewati RLS: setiap query di sini WAJIB memfilter user_id.
import { z } from "zod";

import { InvalidOutputError, type UsageRecorder } from "@/lib/ai/llm";
import { transcribe } from "@/lib/ai/stt";
import { sessionModules, type SessionModules } from "@/lib/ai/tasks/context";
import { runPresentationReview, type PresentationReviewResult } from "@/lib/ai/tasks/presentation-review";
import { runQuestionPlan, type QuestionFinding } from "@/lib/ai/tasks/question-plan";
import { matchesAudioType } from "@/lib/analysis/audio-format";
import {
  computeSpeechMetrics,
  type Segment,
  type SlideEvent,
  type SpeechMetrics,
  type Word,
} from "@/lib/analysis/speech-metrics";
import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";
import { content } from "@/lib/modules";
import { getOwnedSession } from "@/lib/sessions";
import type { AdminClient } from "@/lib/supabase/admin";
import type { Json, SessionRow } from "@/lib/supabase/types";
import { assertAiBudget, usageRecorder } from "@/lib/usage";

export const ANALYSIS_VERSION = "2026-11-v1";
const MIN_WORDS = 20;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const MAX_OFFSET_MS = 1_080_000;
// Analisis yang "menggantung" (fungsi server terhenti) boleh diambil alih setelah ini.
const STALE_MS = 5 * 60 * 1000;

export const presentationSchema = z.strictObject({
  recording_id: z.uuid(),
  slide_events: z
    .array(
      z.strictObject({
        slide_no: z.number().int().min(1).max(40),
        offset_ms: z.number().int().min(0).max(MAX_OFFSET_MS),
      }),
    )
    .min(1)
    .max(400),
});

export type QaState = {
  session_status: SessionRow["status"];
  answered_count: number;
  target_count: number;
  current_turn: { id: string; seq: number; question_text: string; is_followup: boolean } | null;
};

class TooQuietError extends AppError {
  constructor() {
    super("AUDIO_MISSING", "Suara hampir tidak terbaca di rekaman. Periksa mikrofon lalu rekam ulang.");
  }
}

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
}

type Context = { db: AdminClient; userId: string; session: SessionRow; record: UsageRecorder };

export async function getQaState(db: AdminClient, userId: string, session: SessionRow): Promise<QaState> {
  const turns = await db
    .from("qa_turns")
    .select("id, seq, question_text, parent_turn_id, status")
    .eq("session_id", session.id)
    .eq("user_id", userId)
    .order("seq", { ascending: true });
  check(turns.error);
  const rows = turns.data ?? [];
  const current = rows.find((turn) => turn.status === "asked");

  return {
    session_status: session.status,
    answered_count: rows.filter((turn) => turn.parent_turn_id === null && turn.status !== "asked").length,
    target_count: session.qa_question_target,
    current_turn: current
      ? {
          id: current.id,
          seq: current.seq,
          question_text: current.question_text,
          is_followup: current.parent_turn_id !== null,
        }
      : null,
  };
}

function assertEvents(events: SlideEvent[], slideCount: number): void {
  const ordered = events.every((event, i) => i === 0 || event.offset_ms >= events[i - 1].offset_ms);
  if (events[0].offset_ms !== 0 || !ordered || events.some((event) => event.slide_no > slideCount)) {
    throw new AppError("VALIDATION_ERROR", "Catatan pindah slide tidak valid.");
  }
}

async function removeAudio(
  ctx: Context,
  recording: { id: string; storage_path: string },
  status: "deleted" | "failed",
) {
  const { db, userId, session } = ctx;
  const removed = await db.storage.from(getEnv().SUPABASE_AUDIO_BUCKET).remove([recording.storage_path]);
  // Bila penghapusan gagal, status "transcribed" menandai file untuk dibersihkan cron.
  const update = removed.error ? { status: "transcribed" as const } : { status, deleted_at: new Date().toISOString() };
  if (removed.error) log("error", "audio belum terhapus", { session_id: session.id, code: "AUDIO_DELETE" });
  check((await db.from("recordings").update(update).eq("id", recording.id).eq("user_id", userId)).error);
}

// Transkripsi disimpan dulu, baru audio dihapus.
async function ensureTranscript(ctx: Context, recordingId: string, events: SlideEvent[]) {
  const { db, userId, session, record } = ctx;
  const found = await db
    .from("recordings")
    .select("id, storage_path, mime_type, duration_ms, status")
    .eq("id", recordingId)
    .eq("session_id", session.id)
    .eq("user_id", userId)
    .eq("kind", "presentation")
    .maybeSingle();
  check(found.error);
  const recording = found.data;
  const missing = new AppError("AUDIO_MISSING", "Rekaman tidak ditemukan. Unggah atau rekam ulang.");
  if (!recording) throw missing;

  const existing = await db
    .from("transcripts")
    .select("words, stt_meta")
    .eq("session_id", session.id)
    .eq("user_id", userId)
    .eq("recording_id", recordingId)
    .maybeSingle();
  check(existing.error);

  if (existing.data) {
    // Percobaan sebelumnya mungkin terhenti sebelum audio terhapus.
    if (recording.status !== "deleted") await removeAudio(ctx, recording, "deleted");
    const meta = existing.data.stt_meta as { segments: Segment[]; duration_ms: number };
    return { words: existing.data.words as Word[], segments: meta.segments, durationMs: meta.duration_ms };
  }
  if (recording.status === "deleted" || recording.status === "failed") throw missing;

  await assertAiBudget(db, userId, session.id, "stt");
  const bucket = db.storage.from(getEnv().SUPABASE_AUDIO_BUCKET);
  const file = await bucket.download(recording.storage_path);
  if (file.error || !file.data) throw missing;

  const header = new Uint8Array(await file.data.slice(0, 16).arrayBuffer());
  if (file.data.size > MAX_AUDIO_BYTES || !matchesAudioType(header, recording.mime_type)) {
    await bucket.remove([recording.storage_path]);
    throw new AppError("VALIDATION_ERROR", "File rekaman tidak valid. Rekam ulang.");
  }

  const result = await transcribe({
    audio: new Blob([file.data], { type: recording.mime_type }),
    mime: recording.mime_type,
    fallbackDurationMs: recording.duration_ms ?? 0,
    record,
  });

  if (result.words.length < MIN_WORDS) {
    await removeAudio(ctx, recording, "failed");
    throw new TooQuietError();
  }

  // Rekaman baru menggantikan hasil percobaan sebelumnya.
  for (const table of ["presentation_analyses", "qa_turns", "slide_events"] as const) {
    check((await db.from(table).delete().eq("session_id", session.id).eq("user_id", userId)).error);
  }
  check(
    (
      await db.from("slide_events").insert(
        events.map((event, seq) => ({ session_id: session.id, user_id: userId, seq, ...event })),
      )
    ).error,
  );
  const saved = await db.from("transcripts").insert({
    session_id: session.id,
    user_id: userId,
    recording_id: recording.id,
    text: result.text,
    words: result.words,
    stt_meta: {
      model: getEnv().STT_MODEL,
      duration_ms: result.duration_ms,
      segments: result.segments,
      dropped_segments: result.dropped_segments,
    },
  });
  check(saved.error);
  check(
    (
      await db
        .from("sessions")
        .update({ presentation_duration_ms: result.duration_ms })
        .eq("id", session.id)
        .eq("user_id", userId)
    ).error,
  );
  await removeAudio(ctx, recording, "deleted");

  return { words: result.words, segments: result.segments, durationMs: result.duration_ms };
}

async function loadSlidesAndEvents(ctx: Context) {
  const { db, userId, session } = ctx;
  const [slides, events] = await Promise.all([
    db
      .from("deck_slides")
      .select("slide_no, title, text, numbers")
      .eq("session_id", session.id)
      .eq("user_id", userId)
      .order("slide_no", { ascending: true }),
    db
      .from("slide_events")
      .select("slide_no, offset_ms")
      .eq("session_id", session.id)
      .eq("user_id", userId)
      .order("seq", { ascending: true }),
  ]);
  check(slides.error);
  check(events.error);
  if (!slides.data?.length || !events.data?.length) {
    throw new AppError("INVALID_STATE", "Data deck atau presentasi tidak lengkap. Buat sesi baru.");
  }
  return {
    slides: slides.data.map((slide) => ({
      slide_no: slide.slide_no,
      title: slide.title,
      text: slide.text ?? "",
      numbers: (slide.numbers ?? []) as string[],
    })),
    events: events.data,
  };
}

function questionFindings(
  metrics: SpeechMetrics,
  skipped: PresentationReviewResult["skipped_points"],
): QuestionFinding[] {
  const aspect = content.rubric.aspects.find((item) => item.id === "terpaku_slide")?.scoring;
  const flagAt = aspect?.method === "linear_per_slide" ? (aspect.flag_at ?? 1) : 1;

  return [
    ...metrics.number_mismatches.map((item) => ({
      slide_no: item.slide_no,
      text: `angka_berbeda, slide ${item.slide_no}: diucapkan ${item.spoken}, di slide tertulis ${item.slide_values.join(", ")}`,
      mustAsk: true,
    })),
    ...skipped.map((item) => ({
      slide_no: item.slide_no,
      text: `poin_terlewat, slide ${item.slide_no}: ${item.point}`,
      mustAsk: true,
    })),
    ...metrics.per_slide
      .filter((slide) => (slide.speech_from_slide_ratio ?? 0) >= flagAt)
      .map((slide) => ({
        slide_no: slide.slide_no,
        text: `membaca_slide, slide ${slide.slide_no}: sebagian besar ucapan sama dengan teks slide`,
        mustAsk: false,
      })),
  ];
}

async function ensureAnalysis(
  ctx: Context,
  modules: SessionModules,
  speech: { words: Word[]; segments: Segment[]; durationMs: number },
) {
  const { db, userId, session, record } = ctx;
  const { slides, events } = await loadSlidesAndEvents(ctx);

  const existing = await db
    .from("presentation_analyses")
    .select("metrics, coverage_findings")
    .eq("session_id", session.id)
    .eq("user_id", userId)
    .maybeSingle();
  check(existing.error);
  if (existing.data) {
    const metrics = existing.data.metrics as SpeechMetrics;
    const coverage = (existing.data.coverage_findings ?? []) as { type: string; slide_no: number; text: string }[];
    const skipped = coverage
      .filter((item) => item.type === "poin_terlewat")
      .map((item) => ({ slide_no: item.slide_no, point: item.text }));
    return { metrics, skipped, slides, events };
  }

  const metrics = computeSpeechMetrics({
    words: speech.words,
    segments: speech.segments,
    events,
    slides,
    durationMs: speech.durationMs,
    targetSec: session.target_duration_sec,
    fillers: content.fillerWords,
  });

  // Keluaran AI yang tidak sah menggagalkan aspek ini saja; gangguan layanan membuat langkah ini diulang.
  let review: PresentationReviewResult | null = null;
  await assertAiBudget(db, userId, session.id, "presentation-review");
  try {
    review = await runPresentationReview({ modules, slides, segments: speech.segments, events, record });
  } catch (error) {
    if (!(error instanceof InvalidOutputError)) throw error;
    log("warn", "tinjauan presentasi gagal", { session_id: session.id, code: error.code });
  }

  const coverage = [
    ...(review?.skipped_points ?? []).map((item) => ({
      type: "poin_terlewat",
      slide_no: item.slide_no,
      text: item.point,
      at_ms: null,
    })),
    ...metrics.number_mismatches.map((item) => ({
      type: "angka_berbeda",
      slide_no: item.slide_no,
      text: `Diucapkan ${item.spoken}, di slide tertulis ${item.slide_values.join(", ")}`,
      at_ms: item.at_ms,
    })),
  ];

  const inserted = await db.from("presentation_analyses").insert({
    session_id: session.id,
    user_id: userId,
    metrics: metrics as unknown as Json,
    language_findings: review?.language_findings ?? null,
    coverage_findings: review ? coverage : null,
    speech_structure: review?.speech_structure ?? null,
    analysis_version: ANALYSIS_VERSION,
    llm_meta: review?.meta ?? null,
  });
  check(inserted.error);

  return { metrics, skipped: review?.skipped_points ?? [], slides, events };
}

async function ensureFirstQuestion(
  ctx: Context,
  modules: SessionModules,
  speech: { segments: Segment[] },
  analysis: Awaited<ReturnType<typeof ensureAnalysis>>,
) {
  const { db, userId, session, record } = ctx;
  const turns = await db.from("qa_turns").select("id").eq("session_id", session.id).eq("user_id", userId);
  check(turns.error);
  if (turns.data?.length) return;

  await assertAiBudget(db, userId, session.id, "question-plan");
  const plan = await runQuestionPlan({
    modules,
    slides: analysis.slides,
    segments: speech.segments,
    events: analysis.events,
    findings: questionFindings(analysis.metrics, analysis.skipped),
    targetCount: session.qa_question_target,
    record,
  });

  // Rencana pertanyaan disimpan bersama metrik; giliran tanya jawab dibuat satu per satu.
  const updated = await db
    .from("presentation_analyses")
    .update({ metrics: { ...analysis.metrics, question_plan: plan.questions } as unknown as Json })
    .eq("session_id", session.id)
    .eq("user_id", userId);
  check(updated.error);

  const first = plan.questions[0];
  const inserted = await db.from("qa_turns").insert({
    session_id: session.id,
    user_id: userId,
    seq: 1,
    question_text: first.question_text,
    slide_nos: first.slide_nos,
    is_challenge: first.is_challenge,
    llm_meta: plan.meta,
  });
  check(inserted.error);
}

export async function analyzePresentation(
  db: AdminClient,
  userId: string,
  sessionId: string,
  input: z.infer<typeof presentationSchema>,
): Promise<QaState> {
  const session = await getOwnedSession(db, userId, sessionId);
  // Respons yang hilang di jaringan: kembalikan keadaan yang sudah ada.
  if (session.status === "qa_in_progress") return getQaState(db, userId, session);

  const stale =
    session.status === "analyzing_presentation" && Date.now() - Date.parse(session.updated_at) > STALE_MS;
  const retrying = session.status === "failed" && session.failed_stage === "presentation";
  if (session.status !== "deck_checked" && !retrying && !stale) {
    const busy = session.status === "analyzing_presentation";
    throw new AppError(
      "INVALID_STATE",
      busy ? "Rekaman sedang dianalisis. Tunggu sebentar." : "Presentasi tidak bisa dianalisis pada tahap ini.",
    );
  }
  assertEvents(input.slide_events, session.deck_slide_count ?? 0);

  // Klaim sesi: hanya satu permintaan yang boleh memproses.
  let claim = db
    .from("sessions")
    .update({ status: "analyzing_presentation", failed_stage: null })
    .eq("id", sessionId)
    .eq("user_id", userId)
    .eq("status", session.status);
  if (stale) claim = claim.eq("updated_at", session.updated_at);
  const claimed = await claim.select("id");
  check(claimed.error);
  if (!claimed.data?.length) throw new AppError("INVALID_STATE", "Rekaman sedang dianalisis. Tunggu sebentar.");

  const ctx: Context = { db, userId, session, record: usageRecorder(db, userId, sessionId) };
  const setStatus = async (status: SessionRow["status"], failedStage: string | null) => {
    const result = await db
      .from("sessions")
      .update({ status, failed_stage: failedStage })
      .eq("id", sessionId)
      .eq("user_id", userId)
      .eq("status", "analyzing_presentation");
    check(result.error);
  };

  try {
    const modules = sessionModules(session);
    const speech = await ensureTranscript(ctx, input.recording_id, input.slide_events);
    const analysis = await ensureAnalysis(ctx, modules, speech);
    await ensureFirstQuestion(ctx, modules, speech, analysis);
    await setStatus("qa_in_progress", null);
  } catch (error) {
    // Rekaman tanpa suara: pengguna cukup merekam ulang.
    if (error instanceof TooQuietError) await setStatus("deck_checked", null);
    else await setStatus("failed", "presentation");
    throw error;
  }

  return getQaState(db, userId, { ...session, status: "qa_in_progress" });
}
