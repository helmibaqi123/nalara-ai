import Link from "next/link";

import { SessionActionMenu } from "@/components/history/session-action-menu";
import { SessionStatusBadge } from "@/components/history/session-status-badge";
import type { HistorySessionItem } from "@/components/history/types";
import type { SessionStatus } from "@/components/types";

const RESUMABLE_STATUSES = new Set<SessionStatus>([
  "draft",
  "deck_checked",
  "analyzing_presentation",
  "qa_in_progress",
  "scoring",
]);

function formatFullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

type SessionHistoryCardProps = {
  session: HistorySessionItem;
  onRequestDelete: (session: HistorySessionItem) => void;
};

export function SessionHistoryCard({ session, onRequestDelete }: SessionHistoryCardProps) {
  const dateLabel = formatFullDate(session.createdAt);
  const isCompleted = session.status === "completed";
  const isResumable = RESUMABLE_STATUSES.has(session.status);

  const hasQaProgress =
    session.status === "qa_in_progress" &&
    typeof session.qaAnsweredCount === "number" &&
    typeof session.qaTargetCount === "number";

  const progressText = hasQaProgress
    ? `tanya jawab ${session.qaAnsweredCount} dari ${session.qaTargetCount}`
    : isResumable
      ? session.stageLabel
      : session.eventTypeLabel;

  const resumeHref =
    session.status === "draft" || session.status === "deck_checked"
      ? "/latihan"
      : `/sesi/${session.id}`;

  return (
    <article className="animate-fade-up flex flex-col justify-between gap-4 rounded-2xl border border-warm-border bg-white px-5 py-4 shadow-[0_2px_10px_rgba(32,37,52,0.02)] transition duration-150 hover:border-navy/30 sm:flex-row sm:items-center">
      {/* Informasi sesi */}
      <div className="min-w-0 flex-1">
        <h2 className="font-sans text-[15px] font-semibold tracking-normal text-ink">
          {dateLabel} · {session.themeLabel}
        </h2>
        <p className="mt-0.5 text-[13px] text-muted">
          {session.roleLabel} · {isResumable ? `${session.eventTypeLabel} · ${progressText}` : session.eventTypeLabel}
        </p>
      </div>

      {/* Skor, status, aksi utama, dan menu opsi */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-4">
        <div className="flex items-center gap-3">
          {isCompleted && session.totalScore !== null ? (
            <span className="font-display text-2xl font-extrabold tabular-nums text-ink">
              {Math.round(session.totalScore)}
            </span>
          ) : (
            <span aria-label="Belum ada skor" className="text-xl font-bold text-muted">
              —
            </span>
          )}

          <SessionStatusBadge status={session.status} />
        </div>

        <div className="flex items-center gap-1.5">
          {isCompleted && (
            <Link
              href={`/sesi/${session.id}`}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-navy px-4 py-1.5 text-xs font-semibold text-navy transition duration-150 hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Lihat laporan
            </Link>
          )}

          {isResumable && (
            <Link
              href={resumeHref}
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-navy px-5 py-1.5 text-xs font-semibold text-white transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Lanjutkan
            </Link>
          )}

          <SessionActionMenu
            sessionLabel={`${dateLabel} ${session.themeLabel}`}
            onDelete={() => onRequestDelete(session)}
          />
        </div>
      </div>
    </article>
  );
}
