import Link from "next/link";

import type { DashboardSessionItem } from "@/components/dashboard/types";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function RecentSummaryCard({ sessions }: { sessions: DashboardSessionItem[] }) {
  const completed = sessions.filter(
    (item): item is DashboardSessionItem & { totalScore: number } =>
      item.status === "completed" && item.totalScore !== null,
  );

  if (completed.length === 0) return null;

  const recentCompleted = completed.slice(0, 4);

  return (
    <section
      aria-labelledby="summary-heading"
      className="animate-fade-up flex flex-col gap-4 rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_6px_22px_rgba(32,37,52,0.03)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="summary-heading" className="font-display text-base font-extrabold text-ink">
          Ringkasan sesi selesai
        </h2>
        <span className="text-xs font-medium text-muted">
          {completed.length} sesi selesai
        </span>
      </div>

      <ul className="grid gap-2.5 sm:grid-cols-2">
        {recentCompleted.map((item) => (
          <li key={item.id}>
            <Link
              href={`/sesi/${item.id}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-warm-border/80 bg-cream/60 px-4 py-3 transition duration-150 hover:border-navy/35 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{item.eventTypeLabel}</p>
                <p className="truncate text-xs text-muted">
                  {formatShortDate(item.createdAt)} · {item.themeLabel}
                </p>
              </div>
              <span className="font-display text-lg font-extrabold tabular-nums text-navy">
                {Math.round(item.totalScore)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
