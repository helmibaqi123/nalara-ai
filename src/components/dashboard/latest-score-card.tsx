import Link from "next/link";

import type { LatestScoreData } from "@/components/dashboard/types";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function LatestScoreCard({ data }: { data: LatestScoreData }) {
  const dateLabel = formatShortDate(data.createdAt);
  const roundedScore = Math.round(data.score);
  const delta = data.deltaFromPrevious !== null ? Math.round(data.deltaFromPrevious) : null;
  const deltaLabel =
    delta === null
      ? null
      : delta > 0
        ? `+${delta} dari sesi lalu`
        : delta < 0
          ? `${delta} dari sesi lalu`
          : "Sama dengan sesi lalu";

  return (
    <section
      aria-labelledby="latest-score-heading"
      className="animate-fade-up relative overflow-hidden rounded-[1.5rem] bg-navy p-6 text-cream shadow-[0_10px_28px_rgba(25,38,64,0.16)] sm:p-7"
    >
      {/* Pola gelombang statis halus agar tidak mengganggu keterbacaan */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 160"
        fill="none"
        className="pointer-events-none absolute right-0 bottom-0 h-36 w-72 opacity-15"
      >
        <path
          d="M0 120C60 88 120 140 185 108C250 76 315 112 400 68"
          stroke="#f5e283"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        <path
          d="M20 144C95 104 165 152 240 122C305 96 355 124 400 94"
          stroke="#ffffff"
          strokeWidth="1.25"
          strokeDasharray="3 5"
        />
      </svg>

      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 id="latest-score-heading" className="font-sans text-xs font-semibold tracking-wide text-cream/80">
            Skor terakhir
          </h2>

          {deltaLabel && (
            <span className="inline-flex items-center rounded-full bg-butter px-3.5 py-1 text-xs font-bold text-ink">
              {deltaLabel}
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-2">
          <p className="font-display text-5xl leading-none font-extrabold tracking-tight text-white sm:text-[3.5rem]">
            {roundedScore}
          </p>
          <span className="text-sm font-medium text-cream/70">/ 100</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs leading-relaxed text-cream/85 sm:text-[13px]">
            {data.eventTypeLabel} · {data.roleLabel} · {data.themeLabel}
            {dateLabel ? ` · ${dateLabel}` : ""}
          </p>

          <Link
            href={`/sesi/${data.sessionId}`}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-white/20 px-3.5 py-1 text-xs font-semibold text-white transition hover:border-white/45 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter"
          >
            <span>Lihat laporan</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
