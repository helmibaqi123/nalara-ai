import { redirect } from "next/navigation";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import type { HistorySessionItem } from "@/components/history/types";
import type { SessionStatus } from "@/components/types";
import { SessionHistoryClient } from "@/features/history/session-history-client";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { getMe } from "@/lib/me";
import { publicModules } from "@/lib/modules";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SessionRow } from "@/lib/supabase/types";

const PAGE_SIZE = 20;

const STAGE_LABELS: Record<SessionStatus, string> = {
  draft: "menyiapkan sesi",
  deck_checked: "deck diperiksa",
  analyzing_presentation: "menganalisis presentasi",
  qa_in_progress: "tanya jawab",
  scoring: "menghitung skor",
  completed: "selesai",
  failed: "gagal",
  abandoned: "ditinggalkan",
};

export default async function RiwayatPage() {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const db = createAdminClient();
  const me = await getMe(db, user, CONSENT_VERSION);
  if (!me.consent_complete) redirect("/persetujuan");

  const modules = publicModules();
  const events = Object.fromEntries(modules.event_types.map((e) => [e.id, e.label]));
  const roles = Object.fromEntries(modules.roles.map((r) => [r.id, r.label]));
  const themes = Object.fromEntries(modules.themes.map((t) => [t.id, t.label]));
  const quotaRemaining = Math.max(me.quota.daily_limit - me.quota.used_last_24h, 0);

  let initialItems: HistorySessionItem[] = [];
  let initialNextCursor: string | null = null;
  let initialError: string | null = null;

  try {
    const { data, error } = await db
      .from("sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(PAGE_SIZE + 1);

    if (error) throw error;

    const rows = (data ?? []) as SessionRow[];
    const hasMore = rows.length > PAGE_SIZE;
    const pageRows = hasMore ? rows.slice(0, PAGE_SIZE) : rows;
    initialNextCursor = hasMore ? pageRows[pageRows.length - 1]?.created_at ?? null : null;

    const qaRows = pageRows.filter((r) => r.status === "qa_in_progress");
    const qaProgressBySession = new Map<string, number>();

    if (qaRows.length > 0) {
      const { data: turns } = await db
        .from("qa_turns")
        .select("session_id, status")
        .eq("user_id", user.id)
        .in(
          "session_id",
          qaRows.map((r) => r.id),
        );

      for (const turn of turns ?? []) {
        if (turn.status === "answered" || turn.status === "evaluated") {
          qaProgressBySession.set(
            turn.session_id,
            (qaProgressBySession.get(turn.session_id) ?? 0) + 1,
          );
        }
      }
    }

    initialItems = pageRows.map((row) => ({
      id: row.id,
      status: row.status,
      eventTypeId: row.event_type_id,
      eventTypeLabel: events[row.event_type_id] ?? row.event_type_id,
      roleLabel: roles[row.role_id] ?? row.role_id,
      themeLabel: themes[row.theme_id] ?? row.theme_id,
      createdAt: row.created_at,
      totalScore: row.total_score,
      stageLabel: STAGE_LABELS[row.status],
      qaAnsweredCount:
        row.status === "qa_in_progress" ? qaProgressBySession.get(row.id) ?? 0 : undefined,
      qaTargetCount:
        row.status === "qa_in_progress" ? row.qa_question_target : undefined,
    }));
  } catch {
    initialError = "Riwayat sesi tidak bisa dimuat saat ini. Coba lagi.";
  }

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppNavbar activePath="/riwayat" />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <SessionHistoryClient
          initialItems={initialItems}
          initialNextCursor={initialNextCursor}
          quotaRemaining={quotaRemaining}
          initialError={initialError}
          labels={{ events, roles, themes, stages: STAGE_LABELS }}
        />
      </main>
    </div>
  );
}
