import Link from "next/link";

import type { DashboardSessionItem } from "@/components/dashboard/types";
import type { SessionStatus } from "@/components/types";

function formatFullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

const RESUMABLE_STATUSES = new Set<SessionStatus>([
  "draft",
  "deck_checked",
  "analyzing_presentation",
  "qa_in_progress",
  "scoring",
]);

function StatusBadge({ status }: { status: SessionStatus }) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
          <path d="M3.5 8.2L6.5 11.2L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Selesai</span>
      </span>
    );
  }

  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 5v3.2M8 10.8h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span>Gagal</span>
      </span>
    );
  }

  if (status === "abandoned") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
          <path d="M4.5 8h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span>Ditinggalkan</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 5v3.2l2 1.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span>Berlangsung</span>
    </span>
  );
}

export function RecentSessions({ sessions }: { sessions: DashboardSessionItem[] }) {
  if (sessions.length === 0) return null;

  return (
    <section aria-labelledby="recent-sessions-heading" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="recent-sessions-heading" className="font-display text-lg font-extrabold text-ink">
          Sesi terakhir
        </h2>

        <Link
          href="/riwayat"
          className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-navy underline-offset-4 transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Lihat semua riwayat
        </Link>
      </div>

      <ul className="flex flex-col gap-2.5">
        {sessions.map((session) => {
          const isCompleted = session.status === "completed";
          const isResumable = RESUMABLE_STATUSES.has(session.status);
          const href =
            session.status === "draft" || session.status === "deck_checked"
              ? "/latihan"
              : isCompleted || isResumable
                ? `/sesi/${session.id}`
                : null;

          const content = (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warm-border bg-white px-5 py-4 shadow-[0_2px_10px_rgba(32,37,52,0.02)] transition duration-150 group-hover:border-navy/35">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink sm:text-[15px]">
                  {formatFullDate(session.createdAt)} · {session.themeLabel}
                </p>
                <p className="text-xs text-muted sm:text-[13px]">
                  {session.eventTypeLabel} · {session.roleLabel}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {isCompleted && session.totalScore !== null && (
                  <span className="font-display text-2xl font-extrabold tabular-nums text-ink">
                    {Math.round(session.totalScore)}
                  </span>
                )}
                <StatusBadge status={session.status} />
                {isResumable && (
                  <span className="text-xs font-semibold text-navy underline-offset-4 group-hover:underline">
                    Lanjutkan
                  </span>
                )}
              </div>
            </div>
          );

          return (
            <li key={session.id}>
              {href ? (
                <Link
                  href={href}
                  className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  {content}
                </Link>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
