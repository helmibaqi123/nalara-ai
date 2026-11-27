// Pencatatan dan batas pemakaian AI. Kuota penyedia dibagi semua pengguna.
import type { AiUsage, UsageRecorder } from "@/lib/ai/llm";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";
import type { AdminClient } from "@/lib/supabase/admin";

// Panggilan maksimal per sesi, termasuk coba ulang. Satu sesi wajar: 1 presentasi + maksimal 8 jawaban.
export const AI_BUDGET = {
  stt: 24,
  "deck-review": 8,
  "presentation-review": 8,
  "question-plan": 8,
  "answer-eval": 30,
  advice: 8,
} as const;

export function usageRecorder(db: AdminClient, userId: string, sessionId: string): UsageRecorder {
  return async (usage: AiUsage) => {
    const { error } = await db.from("api_usage").insert({ user_id: userId, session_id: sessionId, ...usage });
    // Gagal mencatat tidak boleh menggagalkan latihan pengguna.
    if (error) log("warn", "pemakaian AI tidak tercatat", { code: "USAGE_INSERT", session_id: sessionId });
  };
}

export async function hasAiBudget(
  db: AdminClient,
  userId: string,
  sessionId: string,
  task: keyof typeof AI_BUDGET,
): Promise<boolean> {
  let query = db.from("api_usage").select("id").eq("user_id", userId).eq("session_id", sessionId);
  query = task === "stt" ? query.eq("kind", "stt") : query.eq("kind", "llm").eq("prompt_id", task);
  const { data, error } = await query;
  if (error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
  return (data?.length ?? 0) < AI_BUDGET[task];
}

export async function assertAiBudget(
  db: AdminClient,
  userId: string,
  sessionId: string,
  task: keyof typeof AI_BUDGET,
): Promise<void> {
  if (!(await hasAiBudget(db, userId, sessionId, task))) {
    throw new AppError("QUOTA_EXCEEDED", "Batas percobaan untuk sesi ini sudah habis. Buat sesi baru.");
  }
}
