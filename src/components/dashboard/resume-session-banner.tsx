import Link from "next/link";

import type { ResumableSession } from "@/components/dashboard/types";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function ResumeSessionBanner({ session }: { session: ResumableSession }) {
  const dateLabel = formatShortDate(session.createdAt);
  const hasQaProgress =
    session.status === "qa_in_progress" &&
    typeof session.qaAnsweredCount === "number" &&
    typeof session.qaTargetCount === "number";

  const detailText = hasQaProgress
    ? `tanya jawab ${session.qaAnsweredCount} dari ${session.qaTargetCount}`
    : session.stageLabel;

  const targetHref =
    session.status === "draft" || session.status === "deck_checked"
      ? "/latihan"
      : `/sesi/${session.id}`;

  return (
    <aside
      aria-label="Sesi yang belum selesai"
      className="animate-fade-up flex flex-col justify-between gap-3 rounded-2xl bg-butter px-5 py-3.5 text-ink shadow-[0_4px_16px_rgba(32,37,52,0.05)] sm:flex-row sm:items-center"
    >
      <p className="text-sm font-medium leading-snug text-ink">
        Sesi {dateLabel} belum selesai ({detailText}).
      </p>

      <Link
        href={targetHref}
        className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:self-auto"
      >
        Lanjutkan
      </Link>
    </aside>
  );
}
