import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ImprovementCard } from "@/components/dashboard/improvement-card";
import { LatestScoreCard } from "@/components/dashboard/latest-score-card";
import { QuotaCard } from "@/components/dashboard/quota-card";
import { RecentSessions } from "@/components/dashboard/recent-sessions";
import { RecentSummaryCard } from "@/components/dashboard/recent-summary-card";
import { ResumeSessionBanner } from "@/components/dashboard/resume-session-banner";
import type { DashboardData } from "@/components/dashboard/types";

type DashboardViewProps = {
  data: DashboardData | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
};

export function DashboardView({
  data,
  loading = false,
  error = null,
  onRetry,
}: DashboardViewProps) {
  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <section
        role="alert"
        className="flex flex-col items-start gap-4 rounded-[1.5rem] border border-red-200 bg-red-50 p-6 text-red-900"
      >
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-xl font-extrabold text-red-900">
            Dashboard tidak bisa dimuat
          </h1>
          <p className="text-sm text-red-800">
            {error ?? "Terjadi kendala saat memuat data latihanmu. Silakan coba lagi."}
          </p>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Coba lagi
          </button>
        )}
      </section>
    );
  }

  const quotaRemaining = Math.max(data.quota.dailyLimit - data.quota.usedLast24h, 0);

  if (!data.hasAnySession) {
    return (
      <div className="flex flex-col gap-6">
        <DashboardHeader
          displayName={data.displayName}
          quotaRemaining={quotaRemaining}
          resetsAt={data.quota.resetsAt}
          showCta={false}
        />
        <DashboardEmptyState quotaRemaining={quotaRemaining} />
      </div>
    );
  }

  const hasLeftColumn = Boolean(data.latestScore) || data.recentSessions.some((s) => s.status === "completed");

  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader
        displayName={data.displayName}
        quotaRemaining={quotaRemaining}
        resetsAt={data.quota.resetsAt}
      />

      {data.resumableSession && <ResumeSessionBanner session={data.resumableSession} />}

      <div className={hasLeftColumn ? "grid gap-5 lg:grid-cols-[1.55fr_1fr]" : "grid gap-5 sm:grid-cols-2"}>
        {hasLeftColumn && (
          <div className="flex flex-col gap-5">
            {data.latestScore && <LatestScoreCard data={data.latestScore} />}
            <RecentSummaryCard sessions={data.recentSessions} />
          </div>
        )}

        <div className="flex flex-col gap-5">
          <QuotaCard quota={data.quota} />
          <ImprovementCard aspects={data.improvementAspects} />
        </div>
      </div>

      <RecentSessions sessions={data.recentSessions} />
    </div>
  );
}
