// Tanya jawab: giliran pertanyaan, penilaian jawaban lisan, pertanyaan lanjutan, dan mengakhiri.
// Klien admin melewati RLS: setiap query di sini WAJIB memfilter user_id.
import { z } from "zod";

import { InvalidOutputError } from "@/lib/ai/llm";
import { transcribe } from "@/lib/ai/stt";
import { sessionModules } from "@/lib/ai/tasks/context";
import { runAnswerEval } from "@/lib/ai/tasks/answer-eval";
import type { PlannedQuestion } from "@/lib/ai/tasks/question-plan";
import type { AnswerEvaluation } from "@/lib/analysis/scoring";
import type { Segment } from "@/lib/analysis/speech-metrics";
import { audioMissing, downloadAudio, removeAudio } from "@/lib/audio-storage";
import { AppError } from "@/lib/errors";
import { ANSWER_GRACE_MS, ANSWER_MAX_MS } from "@/lib/limits";
import { log } from "@/lib/logger";
import { getOwnedSession } from "@/lib/sessions";
import type { AdminClient } from "@/lib/supabase/admin";
import type { Json, SessionRow } from "@/lib/supabase/types";
import { assertAiBudget, usageRecorder } from "@/lib/usage";

const MIN_ANSWER_WORDS = 3;
const UNIQUE_VIOLATION = "23505";

export const answerSchema = z.strictObject({
  recording_id: z.uuid(),
  pre_record_delay_ms: z.number().int().min(0).max(600_000),
});

export type QaState = {
  session_status: SessionRow["status"];
  answered_count: number;
  target_count: number;
  current_turn: {
    id: string;
    seq: number;
    question_text: string;
    is_followup: boolean;
    /** Terisi bila jawaban sudah ditranskripsi tetapi belum dinilai: kirim ulang id ini. */
    pending_recording_id: string | null;
  } | null;
};

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
}

async function loadTurns(db: AdminClient, userId: string, sessionId: string) {
  const turns = await db
    .from("qa_turns")
    .select("id, seq, question_text, parent_turn_id, status, is_challenge, slide_nos, evaluation, answer_text")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .order("seq", { ascending: true });
  check(turns.error);
  return turns.data ?? [];
}

type Turn = Awaited<ReturnType<typeof loadTurns>>[number];

const isPending = (turn: Turn) => turn.status === "asked" || turn.status === "answered";

// Menentukan giliran berikutnya. Aman dipanggil berulang: nomor urut unik mencegah giliran ganda.
async function advance(db: AdminClient, userId: string, session: SessionRow, turns: Turn[]): Promise<SessionRow["status"]> {
  const last = turns.at(-1);
  const seq = (last?.seq ?? 0) + 1;
  const base = { session_id: session.id, user_id: userId, seq };
  const insert = async (values: { question_text: string; slide_nos: Json; is_challenge: boolean; parent_turn_id?: string }) => {
    const result = await db.from("qa_turns").insert({ ...base, ...values });
    if (result.error && result.error.code !== UNIQUE_VIOLATION) check(result.error);
    return session.status;
  };

  // Maksimal satu pertanyaan lanjutan untuk tiap pertanyaan utama (AC-14).
  const evaluation = last?.evaluation as AnswerEvaluation | null | undefined;
  if (last && last.parent_turn_id === null && last.status === "evaluated" && evaluation?.followup_needed) {
    if (evaluation.followup_question) {
      return insert({
        question_text: evaluation.followup_question,
        slide_nos: last.slide_nos,
        is_challenge: false,
        parent_turn_id: last.id,
      });
    }
  }

  const analysis = await db
    .from("presentation_analyses")
    .select("metrics")
    .eq("session_id", session.id)
    .eq("user_id", userId)
    .maybeSingle();
  check(analysis.error);
  const plan = (analysis.data?.metrics as { question_plan?: PlannedQuestion[] } | undefined)?.question_plan ?? [];
  const asked = turns.filter((turn) => turn.parent_turn_id === null).length;
  const next = asked < session.qa_question_target ? plan[asked] : undefined;
  if (next) {
    return insert({ question_text: next.question_text, slide_nos: next.slide_nos, is_challenge: next.is_challenge });
  }

  const updated = await db
    .from("sessions")
    .update({ status: "scoring" })
    .eq("id", session.id)
    .eq("user_id", userId)
    .eq("status", "qa_in_progress");
  check(updated.error);
  return "scoring";
}

export async function getQaState(db: AdminClient, userId: string, session: SessionRow): Promise<QaState> {
  let status = session.status;
  let turns = await loadTurns(db, userId, session.id);
  // Pemulihan: bila server pernah terhenti sebelum membuat giliran berikutnya.
  if (status === "qa_in_progress" && !turns.some(isPending)) {
    status = await advance(db, userId, session, turns);
    turns = await loadTurns(db, userId, session.id);
  }

  const current = status === "qa_in_progress" ? turns.find(isPending) : undefined;
  let pendingRecording: string | null = null;
  if (current?.status === "answered") {
    const found = await db
      .from("recordings")
      .select("id")
      .eq("session_id", session.id)
      .eq("user_id", userId)
      .eq("qa_turn_id", current.id)
      .order("created_at", { ascending: true });
    check(found.error);
    pendingRecording = found.data?.at(-1)?.id ?? null;
  }

  const mains = turns.filter((turn) => turn.parent_turn_id === null);
  return {
    session_status: status,
    answered_count: mains.filter(
      (main) => !isPending(main) && !turns.some((turn) => turn.parent_turn_id === main.id && isPending(turn)),
    ).length,
    target_count: session.qa_question_target,
    current_turn: current
      ? {
          id: current.id,
          seq: current.seq,
          question_text: current.question_text,
          is_followup: current.parent_turn_id !== null,
          pending_recording_id: pendingRecording,
        }
      : null,
  };
}

// Transkripsi jawaban, simpan, lalu hapus audionya.
async function transcribeAnswer(
  db: AdminClient,
  userId: string,
  session: SessionRow,
  turnId: string,
  input: z.infer<typeof answerSchema>,
): Promise<string> {
  const found = await db
    .from("recordings")
    .select("id, storage_path, mime_type, duration_ms, status")
    .eq("id", input.recording_id)
    .eq("session_id", session.id)
    .eq("user_id", userId)
    .eq("qa_turn_id", turnId)
    .maybeSingle();
  check(found.error);
  const recording = found.data;
  if (!recording || recording.status === "deleted" || recording.status === "failed") throw audioMissing();

  await assertAiBudget(db, userId, session.id, "stt");
  const audio = await downloadAudio(db, recording);
  const result = await transcribe({
    audio,
    mime: recording.mime_type,
    fallbackDurationMs: recording.duration_ms ?? 0,
    record: usageRecorder(db, userId, session.id),
  });
  // Panjang audio asli diperiksa, bukan hanya angka yang dilaporkan browser (AC-21).
  if (result.duration_ms > ANSWER_MAX_MS + ANSWER_GRACE_MS) {
    await removeAudio(db, userId, session.id, recording, "failed");
    throw new AppError("VALIDATION_ERROR", "Jawaban melebihi 2 menit. Rekam ulang.");
  }

  // Jeda sampai bicara = jeda sebelum menekan tombol + hening di awal rekaman.
  const silence = input.pre_record_delay_ms + (result.words[0]?.start_ms ?? recording.duration_ms ?? 0);
  const saved = await db
    .from("qa_turns")
    .update({
      status: "answered",
      answer_text: result.text,
      silence_before_ms: Math.round(silence),
      answered_at: new Date().toISOString(),
    })
    .eq("id", turnId)
    .eq("user_id", userId)
    .eq("status", "asked");
  check(saved.error);
  await removeAudio(db, userId, session.id, recording, "deleted");
  return result.text;
}

const emptyEvaluation = (): AnswerEvaluation => ({
  no_substance: true,
  items: {},
  followup_needed: false,
  followup_question: null,
  better_answer_example: null,
});

async function evaluateAnswer(db: AdminClient, userId: string, session: SessionRow, turns: Turn[], turn: Turn, answer: string) {
  const save = async (values: { status: "evaluated" | "failed"; evaluation: Json | null; llm_meta: Json | null }) => {
    const saved = await db.from("qa_turns").update(values).eq("id", turn.id).eq("user_id", userId).eq("status", "answered");
    check(saved.error);
  };

  if (answer.split(/\s+/).filter(Boolean).length < MIN_ANSWER_WORDS) {
    return save({ status: "evaluated", evaluation: emptyEvaluation(), llm_meta: null });
  }

  const [slides, events, transcripts] = await Promise.all([
    db.from("deck_slides").select("slide_no, title, text").eq("session_id", session.id).eq("user_id", userId)
      .order("slide_no", { ascending: true }),
    db.from("slide_events").select("slide_no, offset_ms").eq("session_id", session.id).eq("user_id", userId)
      .order("seq", { ascending: true }),
    db.from("transcripts").select("stt_meta").eq("session_id", session.id).eq("user_id", userId)
      .order("created_at", { ascending: true }),
  ]);
  check(slides.error);
  check(events.error);
  check(transcripts.error);

  const parent = turns.find((item) => item.id === turn.parent_turn_id);
  await assertAiBudget(db, userId, session.id, "answer-eval");
  try {
    const result = await runAnswerEval({
      modules: sessionModules(session),
      question: { text: turn.question_text, is_challenge: turn.is_challenge, slide_nos: turn.slide_nos as number[] },
      previous: parent ? { question: parent.question_text, answer: parent.answer_text ?? "" } : null,
      slides: (slides.data ?? []).map((s) => ({ slide_no: s.slide_no, title: s.title, text: s.text ?? "" })),
      segments: (transcripts.data?.at(-1)?.stt_meta as { segments?: Segment[] } | null)?.segments ?? [],
      events: events.data ?? [],
      answer,
      record: usageRecorder(db, userId, session.id),
    });
    await save({ status: "evaluated", evaluation: result.evaluation, llm_meta: result.meta });
  } catch (error) {
    // Jawaban AI yang tidak terbaca: giliran ini dilewati. Gangguan layanan: bisa dikirim ulang.
    if (!(error instanceof InvalidOutputError)) throw error;
    log("warn", "penilaian jawaban gagal", { session_id: session.id, code: error.code });
    await save({ status: "failed", evaluation: null, llm_meta: null });
  }
}

export async function submitAnswer(
  db: AdminClient,
  userId: string,
  sessionId: string,
  turnId: string,
  input: z.infer<typeof answerSchema>,
): Promise<QaState> {
  const session = await getOwnedSession(db, userId, sessionId);
  const turns = await loadTurns(db, userId, sessionId);
  const turn = turns.find((item) => item.id === turnId);
  if (!turn) throw new AppError("NOT_FOUND", "Pertanyaan tidak ditemukan.");

  // Kiriman ulang atas pertanyaan yang sudah selesai tidak menilai dua kali (AC-16).
  if (!isPending(turn)) return getQaState(db, userId, session);
  if (session.status !== "qa_in_progress") {
    throw new AppError("INVALID_STATE", "Tanya jawab sudah selesai.");
  }

  const answer =
    turn.status === "asked"
      ? await transcribeAnswer(db, userId, session, turn.id, input)
      : (turn.answer_text ?? "");
  await evaluateAnswer(db, userId, session, turns, turn, answer);

  return getQaState(db, userId, session);
}

export async function endQa(db: AdminClient, userId: string, sessionId: string): Promise<QaState> {
  const session = await getOwnedSession(db, userId, sessionId);
  if (session.status === "scoring") return getQaState(db, userId, session);
  if (session.status !== "qa_in_progress") throw new AppError("INVALID_STATE", "Tidak ada tanya jawab yang berjalan.");

  const turns = await loadTurns(db, userId, sessionId);
  if (!turns.some((turn) => turn.status !== "asked")) {
    throw new AppError("INVALID_STATE", "Jawab minimal satu pertanyaan sebelum mengakhiri.");
  }
  const updated = await db
    .from("sessions")
    .update({ status: "scoring" })
    .eq("id", sessionId)
    .eq("user_id", userId)
    .eq("status", "qa_in_progress");
  check(updated.error);
  return getQaState(db, userId, { ...session, status: "scoring" });
}
