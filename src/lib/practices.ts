// Latihan = percobaan pertama (repeat_of null) beserta ulangannya (PRD §4a).
// Klien admin melewati RLS: setiap query di sini WAJIB memfilter user_id.
import { z } from "zod";

import type { Practice, PracticeAttempt, PreviousAdvice } from "@/components/types";
import { AppError } from "@/lib/errors";
import { content } from "@/lib/modules";
import { cleanTitle } from "@/lib/practice-name";
import { countAnswered } from "@/lib/qa-turns";
import type { AdminClient } from "@/lib/supabase/admin";
import type { SessionRow } from "@/lib/supabase/types";

// Percobaan yang berhenti sebelum tanya jawab tidak ditampilkan dan tidak dihitung (AC-24).
export const VISIBLE_STATUSES: SessionRow["status"][] = ["qa_in_progress", "scoring", "completed"];
const MAX_SESSIONS = 500;
const TOP_ADVICE = 3;

export const renameSchema = z.strictObject({ title: z.string().max(200) });

const notFound = () => new AppError("NOT_FOUND", "Latihan tidak ditemukan.");

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
}

const COLUMNS =
  "id, repeat_of, title, status, event_type_id, role_id, theme_id, target_duration_sec, total_score, qa_question_target, created_at";

type Row = Pick<
  SessionRow,
  | "id" | "repeat_of" | "title" | "status" | "event_type_id" | "role_id" | "theme_id"
  | "target_duration_sec" | "total_score" | "qa_question_target" | "created_at"
>;

async function answeredCounts(db: AdminClient, userId: string, rows: Row[]): Promise<Map<string, number>> {
  const open = rows.filter((row) => row.status === "qa_in_progress").map((row) => row.id);
  if (open.length === 0) return new Map();
  const turns = await db
    .from("qa_turns")
    .select("id, session_id, parent_turn_id, status")
    .eq("user_id", userId)
    .in("session_id", open);
  check(turns.error);
  return new Map(open.map((id) => [id, countAnswered((turns.data ?? []).filter((turn) => turn.session_id === id))]));
}

// Menyusun satu latihan dari semua barisnya; null bila belum ada percobaan yang layak tampil.
function toPractice(rows: Row[], answered: Map<string, number>): Practice | null {
  const root = rows.find((row) => row.repeat_of === null);
  const visible = rows
    .filter((row) => VISIBLE_STATUSES.includes(row.status))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  if (!root || visible.length === 0) return null;

  const attempts: PracticeAttempt[] = visible.map((row, index) => ({
    session_id: row.id,
    number: index + 1,
    status: row.status,
    total_score: row.total_score === null ? null : Number(row.total_score),
    created_at: row.created_at,
    answered_count: row.status === "qa_in_progress" ? (answered.get(row.id) ?? 0) : row.qa_question_target,
    target_count: row.qa_question_target,
  }));

  return {
    id: root.id,
    title: root.title,
    event_type_id: root.event_type_id,
    role_id: root.role_id,
    theme_id: root.theme_id,
    target_duration_sec: root.target_duration_sec,
    created_at: root.created_at,
    last_attempt_at: visible[visible.length - 1].created_at,
    attempts: attempts.reverse(),
  };
}

export async function listPractices(db: AdminClient, userId: string): Promise<Practice[]> {
  const { data, error } = await db
    .from("sessions")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(MAX_SESSIONS);
  check(error);
  const rows = (data ?? []) as Row[];
  const answered = await answeredCounts(db, userId, rows);

  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const key = row.repeat_of ?? row.id;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups.values()]
    .flatMap((group) => toPractice(group, answered) ?? [])
    .sort((a, b) => b.last_attempt_at.localeCompare(a.last_attempt_at));
}

// Baris percobaan pertama milik pengguna; id percobaan ulang atau milik orang lain dianggap tidak ada.
export async function getPracticeRoot(db: AdminClient, userId: string, practiceId: string): Promise<Row> {
  if (!z.uuid().safeParse(practiceId).success) throw notFound();
  const { data, error } = await db.from("sessions").select(COLUMNS).eq("id", practiceId).eq("user_id", userId).maybeSingle();
  check(error);
  const row = data as Row | null;
  if (!row || row.repeat_of !== null) throw notFound();
  return row;
}

export async function getPractice(db: AdminClient, userId: string, practiceId: string): Promise<Practice> {
  const root = await getPracticeRoot(db, userId, practiceId);
  const repeats = await db.from("sessions").select(COLUMNS).eq("repeat_of", root.id).eq("user_id", userId);
  check(repeats.error);
  const rows = [root, ...((repeats.data ?? []) as Row[])];
  const practice = toPractice(rows, await answeredCounts(db, userId, rows));
  if (!practice) throw notFound();
  return practice;
}

export async function renamePractice(db: AdminClient, userId: string, practiceId: string, title: string) {
  const clean = cleanTitle(title);
  if (!clean) throw new AppError("VALIDATION_ERROR", "Nama latihan tidak boleh kosong.");
  const root = await getPracticeRoot(db, userId, practiceId);
  const updated = await db.from("sessions").update({ title: clean }).eq("id", root.id).eq("user_id", userId);
  check(updated.error);
  return { id: root.id, title: clean };
}

export async function previousAdvice(db: AdminClient, userId: string, practice: Practice): Promise<PreviousAdvice | null> {
  const attempt = practice.attempts.find((item) => item.status === "completed");
  if (!attempt) return null;
  const report = await db
    .from("reports")
    .select("advice, total_score")
    .eq("session_id", attempt.session_id)
    .eq("user_id", userId)
    .maybeSingle();
  check(report.error);
  if (!report.data) return null;

  const advice = report.data.advice as { aspect_id: string; advice: string }[];
  const labels = new Map(content.rubric.aspects.map((aspect) => [aspect.id, aspect.label]));
  return {
    attempt_number: attempt.number,
    total_score: Number(report.data.total_score),
    items: advice.slice(0, TOP_ADVICE).map((item) => ({ label: labels.get(item.aspect_id) ?? item.aspect_id, advice: item.advice })),
  };
}
