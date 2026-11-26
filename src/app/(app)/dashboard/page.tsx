import { redirect } from "next/navigation";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import type {
  DashboardData,
  DashboardSessionItem,
  ImprovementAspect,
  LatestScoreData,
  ResumableSession,
} from "@/components/dashboard/types";
import type { SessionStatus } from "@/components/types";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { getMe } from "@/lib/me";
import { content, publicModules } from "@/lib/modules";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SessionRow } from "@/lib/supabase/types";

const RESUMABLE_STATUSES = new Set<SessionStatus>([
  "draft",
  "deck_checked",
  "analyzing_presentation",
  "qa_in_progress",
  "scoring",
]);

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

export default async function DashboardPage() {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const db = createAdminClient();
  const me = await getMe(db, user, CONSENT_VERSION);
  if (!me.consent_complete) redirect("/persetujuan");

  const modules = publicModules();
  const eventMap = new Map<string, string>(modules.event_types.map((e) => [e.id, e.label]));
  const roleMap = new Map<string, string>(modules.roles.map((r) => [r.id, r.label]));
  const themeMap = new Map<string, string>(modules.themes.map((t) => [t.id, t.label]));
  const aspectLabelMap = new Map<string, string>(content.rubric.aspects.map((a) => [a.id, a.label]));
  const infoMetrics = new Set<string>(content.rubric.info_metrics);

  let data: DashboardData | null = null;
  let loadError: string | null = null;

  try {
    const { data: sessionRows, error: sessionsError } = await db
      .from("sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    if (sessionsError) {
      throw sessionsError;
    }

    const rows = (sessionRows ?? []) as SessionRow[];
    const recentSessions: DashboardSessionItem[] = rows.slice(0, 5).map((row) => ({
      id: row.id,
      status: row.status,
      eventTypeId: row.event_type_id,
      eventTypeLabel: eventMap.get(row.event_type_id) ?? row.event_type_id,
      roleLabel: roleMap.get(row.role_id) ?? row.role_id,
      themeLabel: themeMap.get(row.theme_id) ?? row.theme_id,
      createdAt: row.created_at,
      totalScore: row.total_score,
      contentVersion: row.content_version,
    }));

    const latestResumableRow = rows.find((row) => RESUMABLE_STATUSES.has(row.status)) ?? null;
    let resumableSession: ResumableSession | null = null;
    if (latestResumableRow) {
      let qaAnsweredCount: number | undefined;
      if (latestResumableRow.status === "qa_in_progress") {
        const { data: turns } = await db
          .from("qa_turns")
          .select("status")
          .eq("user_id", user.id)
          .eq("session_id", latestResumableRow.id);
        if (turns) {
          qaAnsweredCount = turns.filter(
            (t) => t.status === "answered" || t.status === "evaluated",
          ).length;
        }
      }
      resumableSession = {
        id: latestResumableRow.id,
        status: latestResumableRow.status,
        stageLabel: STAGE_LABELS[latestResumableRow.status],
        createdAt: latestResumableRow.created_at,
        qaAnsweredCount,
        qaTargetCount:
          latestResumableRow.status === "qa_in_progress"
            ? latestResumableRow.qa_question_target
            : undefined,
      };
    }

    const completedRows = rows.filter(
      (row): row is SessionRow & { total_score: number } =>
        row.status === "completed" && row.total_score !== null,
    );
    const latestCompleted = completedRows[0] ?? null;

    let latestScore: LatestScoreData | null = null;
    let improvementAspects: ImprovementAspect[] = [];

    if (latestCompleted) {
      // Hanya bandingkan sesi dengan jenis acara dan versi rubrik yang kompatibel.
      const previousComparable =
        completedRows
          .slice(1)
          .find(
            (row) =>
              row.event_type_id === latestCompleted.event_type_id &&
              row.content_version === latestCompleted.content_version,
          ) ?? null;

      latestScore = {
        sessionId: latestCompleted.id,
        score: latestCompleted.total_score,
        eventTypeLabel: eventMap.get(latestCompleted.event_type_id) ?? latestCompleted.event_type_id,
        roleLabel: roleMap.get(latestCompleted.role_id) ?? latestCompleted.role_id,
        themeLabel: themeMap.get(latestCompleted.theme_id) ?? latestCompleted.theme_id,
        createdAt: latestCompleted.completed_at ?? latestCompleted.created_at,
        deltaFromPrevious: previousComparable
          ? latestCompleted.total_score - previousComparable.total_score
          : null,
      };

      const { data: aspectRows } = await db
        .from("aspect_scores")
        .select("aspect_id, score, is_estimate")
        .eq("user_id", user.id)
        .eq("session_id", latestCompleted.id);

      if (aspectRows) {
        improvementAspects = aspectRows
          .filter(
            (row): row is { aspect_id: string; score: number; is_estimate: boolean } =>
              row.score !== null && !infoMetrics.has(row.aspect_id),
          )
          .sort((a, b) => a.score - b.score)
          .slice(0, 3)
          .map((row) => ({
            aspectId: row.aspect_id,
            label: aspectLabelMap.get(row.aspect_id) ?? row.aspect_id,
            score: row.score,
            isEstimate: row.is_estimate,
          }));
      }
    }

    data = {
      displayName: me.display_name,
      quota: {
        usedLast24h: me.quota.used_last_24h,
        dailyLimit: me.quota.daily_limit,
        resetsAt: me.quota.resets_at,
      },
      resumableSession,
      latestScore,
      improvementAspects,
      recentSessions,
      hasAnySession: rows.length > 0,
    };
  } catch {
    loadError = "Data sesi tidak bisa dimuat saat ini. Muat ulang halaman untuk mencoba lagi.";
  }

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppNavbar activePath="/dashboard" />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <DashboardView data={data} error={loadError} />
      </main>
    </div>
  );
}
