"use client";

import { useState } from "react";

import type { Report } from "@/components/types";

type Props = {
  report: Report;
  labels: Map<string, string>;
};

export function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, "0")}`;
}

/** Ringkasan metrik presentasi (durasi + tempo bicara informasional) dan penanda momen bila tersedia. */
export function PresentationMetrics({ report, labels }: Props) {
  const markers = report.aspects
    .flatMap((aspect) => aspect.evidence.filter((e) => e.at_ms != null).map((e) => ({ aspect: aspect.aspect_id, e })))
    .sort((a, b) => (a.e.at_ms ?? 0) - (b.e.at_ms ?? 0))
    .map((m, i) => ({ ...m, n: i + 1 }));

  const [active, setActive] = useState<number | null>(markers[0]?.n ?? null);
  const span = Math.max(report.info.duration_ms, ...markers.map((m) => m.e.at_ms ?? 0), 1);
  const x = (ms: number) => `${(Math.min(ms, span) / span) * 100}%`;
  const minutes = Array.from({ length: Math.floor(span / 60_000) + 1 }, (_, i) => i);
  const activeMarker = markers.find((m) => m.n === active);

  const durationItem = report.aspects.find((a) => a.aspect_id === "waktu_proporsi")?.evidence[0]?.text ?? null;
  const targetMatch = durationItem?.match(/dari target (\d+:\d{2})/i);
  const targetClock = targetMatch ? targetMatch[1] : null;

  return (
    <section aria-labelledby="timeline-heading" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="timeline-heading" className="font-display text-xl font-extrabold tracking-tight text-ink">
          Jalannya presentasi
        </h2>
        <span className="text-xs font-medium text-muted">Tempo bicara hanya informasi, tidak dinilai</span>
      </div>

      {/* Bento strip metrik horizontal */}
      <div className="grid grid-cols-1 divide-y divide-warm-border rounded-[20px] border border-warm-border/80 bg-white shadow-[0_4px_16px_rgba(30,36,51,0.03)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="flex items-center gap-3.5 px-5 py-4">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-tint text-navy">
            <svg viewBox="0 0 24 24" fill="none" className="size-5">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
              <path d="M12 7.5v4.8l3.2 1.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs font-semibold text-muted">Durasi presentasi</span>
            <p className="font-display text-2xl font-extrabold tracking-tight tabular-nums text-ink">
              {formatClock(report.info.duration_ms)}
              {targetClock && <span className="ml-1.5 text-sm font-semibold text-muted">/ {targetClock}</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-5 py-4">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-tint text-navy">
            <svg viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs font-semibold text-muted">Tempo bicara</span>
            <p className="font-display text-2xl font-extrabold tracking-tight tabular-nums text-ink">
              {Math.round(report.info.wpm)} <span className="text-sm font-semibold text-muted">kata/menit</span>
            </p>
          </div>
        </div>
      </div>

      {/* Garis waktu momen presentasi bila ada temuan bertanda waktu */}
      {markers.length > 0 && (
        <div className="flex flex-col gap-3 rounded-[20px] border border-warm-border/80 bg-white px-5 py-4 shadow-[0_4px_16px_rgba(30,36,51,0.03)]">
          <p className="text-xs font-semibold text-muted">Momen selama presentasi</p>
          <div className="hidden overflow-x-auto pb-1 sm:block">
            <div className="relative min-w-[34rem] pt-24">
              {activeMarker && (
                <div
                  key={activeMarker.n}
                  className="animate-pop-in absolute top-0 z-10 w-80 -translate-x-1/2 rounded-2xl border border-warm-border bg-cream p-3.5 text-sm shadow-[0_6px_18px_rgba(30,36,51,0.08)]"
                  style={{ left: `clamp(10rem, ${x(activeMarker.e.at_ms ?? 0)}, calc(100% - 10rem))` }}
                >
                  <p className="text-xs font-bold text-rust">
                    {labels.get(activeMarker.aspect) ?? activeMarker.aspect} · {formatClock(activeMarker.e.at_ms ?? 0)}
                  </p>
                  <p className="mt-1 break-words text-ink">{activeMarker.e.text}</p>
                </div>
              )}
              <div className="relative h-2 rounded-full bg-navy-tint">
                {markers.map((m) => (
                  <button
                    key={m.n}
                    type="button"
                    onClick={() => setActive(active === m.n ? null : m.n)}
                    aria-pressed={active === m.n}
                    aria-label={`Penanda ${m.n}, menit ${formatClock(m.e.at_ms ?? 0)}`}
                    className={`press absolute top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xs font-bold text-white ring-2 ring-white transition-transform hover:scale-110 ${
                      active === m.n ? "bg-ink" : "bg-rust"
                    }`}
                    style={{ left: x(m.e.at_ms ?? 0) }}
                  >
                    {m.n}
                  </button>
                ))}
              </div>
              <div className="relative mt-2.5 h-5">
                {minutes.map((m, i) => (
                  <span
                    key={m}
                    className={`absolute top-0 text-xs tabular-nums text-muted ${
                      i === 0 ? "" : i === minutes.length - 1 ? "-translate-x-full" : "-translate-x-1/2"
                    }`}
                    style={{ left: x(m * 60_000) }}
                  >
                    {m}:00
                  </span>
                ))}
              </div>
            </div>
          </div>

          <ol className="flex flex-col divide-y divide-warm-border sm:hidden">
            {markers.map((m) => (
              <li key={m.n} className="flex gap-3 py-3 first:pt-1 last:pb-1">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-rust text-xs font-bold text-white">
                  {m.n}
                </span>
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-rust">
                    {labels.get(m.aspect) ?? m.aspect} · {formatClock(m.e.at_ms ?? 0)}
                  </p>
                  <p className="mt-0.5 break-words text-ink">{m.e.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
