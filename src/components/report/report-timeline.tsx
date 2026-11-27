"use client";

import { useState } from "react";

import { CARD, mmss, mss, RUST, TableToggle } from "@/components/report/report-ui";
import type { TimelineData } from "@/components/report/types";

const WPM_MIN = 80;
const WPM_MAX = 200;
const CHART_H = 200;

export function ReportTimeline({ data }: { data: TimelineData }) {
  const [active, setActive] = useState<number | null>(data.markers.find((m) => m.quote)?.n ?? null);
  const [asTable, setAsTable] = useState(false);

  const span = data.targetMs;
  const x = (ms: number) => `${(Math.min(ms, span) / span) * 100}%`;
  const xv = (ms: number) => (Math.min(ms, span) / span) * 1000;
  const yv = (wpm: number) => CHART_H - ((Math.min(Math.max(wpm, WPM_MIN), WPM_MAX) - WPM_MIN) / (WPM_MAX - WPM_MIN)) * CHART_H;
  const line = data.wpm.map((p) => `${xv(p.atMs)},${yv(p.wpm)}`).join(" ");
  const peak = data.wpm.reduce((a, b) => (b.wpm > a.wpm ? b : a), data.wpm[0]);
  const [idealLo, idealHi] = data.idealWpm;
  const minutes = Array.from({ length: Math.floor(span / 60000) + 1 }, (_, i) => i);
  const activeMarker = data.markers.find((m) => m.n === active);

  return (
    <section id="timeline" aria-labelledby="timeline-heading" className={`${CARD} flex flex-col gap-4 scroll-mt-6`}>
      <h2 id="timeline-heading" className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Jalannya presentasi
      </h2>
      <p className="text-base text-muted">{data.summary}</p>

      {asTable ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2 font-medium">Slide</th>
                <th className="py-2 font-medium">Mulai</th>
                <th className="py-2 font-medium">Durasi</th>
                <th className="py-2 font-medium">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {data.slides.map((s) => (
                <tr key={s.no} className="border-t border-warm-border">
                  <td className="py-2 font-semibold">{s.no}</td>
                  <td className="py-2">{mss(s.startMs)}</td>
                  <td className="py-2">{Math.round((s.endMs - s.startMs) / 1000)} dtk</td>
                  <td className="py-2">
                    {s.readPct !== undefined ? `Dibacakan ${s.readPct}%` : s.tooShort ? "Terlalu cepat" : "–"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ol className="mt-4 flex flex-col gap-1 text-sm">
            {data.markers.map((m) => (
              <li key={m.n}>
                <b>
                  {m.n}. {m.label}
                </b>{" "}
                · menit {mmss(m.atMs)}
                {m.quote && ` · "${m.quote}"`}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="relative min-w-[44rem] pt-40 pb-6">
            {/* Tooltip kutipan */}
            {activeMarker?.quote && (
              <div
                className="absolute top-0 z-10 w-72 -translate-x-1/2 rounded-[20px] bg-white p-4 text-sm shadow-[0_8px_24px_rgba(30,36,51,0.14)]"
                style={{ left: `clamp(9rem, ${x(activeMarker.atMs)}, calc(100% - 9rem))` }}
              >
                <p className="text-ink">Kamu bilang: “{activeMarker.quote}”</p>
                {activeMarker.meta && <p className="mt-1 font-semibold text-rust">{activeMarker.meta}</p>}
              </div>
            )}

            {/* Penanda bernomor + garis vertikal */}
            {data.markers.map((m) => {
              const right = m.atMs / span > 0.7;
              return (
                // ponytail: bottom-[7rem] = pb-6 + sumbu (mt-4 + h-8) + pita slide (h-10); ubah kalau tinggi baris itu berubah
                <div key={m.n} className="absolute top-24 bottom-[7rem] z-10" style={{ left: x(m.atMs) }}>
                  <span aria-hidden="true" className="absolute top-8 bottom-0 left-0 border-l border-dashed border-rust/70" />
                  <button
                    type="button"
                    onClick={() => setActive(active === m.n ? null : m.n)}
                    aria-pressed={active === m.n}
                    className={`absolute top-0 flex items-center gap-2 whitespace-nowrap text-sm font-bold text-rust ${
                      right ? "right-0 flex-row-reverse translate-x-4" : "left-0 -translate-x-4"
                    }`}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-rust text-sm text-white">{m.n}</span>
                    {m.label}
                  </button>
                </div>
              );
            })}

            {/* Grafik kecepatan bicara */}
            <div className="relative" style={{ height: CHART_H }}>
              <span className="absolute -top-5 left-0 text-xs text-muted">{WPM_MAX}</span>
              <span className="absolute top-0 right-0 left-0 border-t border-warm-border" />
              <span className="absolute right-0 bottom-0 left-0 border-t border-warm-border" />
              <span className="absolute -bottom-5 left-0 text-xs text-muted">{WPM_MIN} kata/menit</span>
              <svg viewBox={`0 0 1000 ${CHART_H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                <rect x="0" y={yv(idealHi)} width="1000" height={yv(idealLo) - yv(idealHi)} fill="#F5E283" />
                <defs>
                  <clipPath id="above-ideal">
                    <rect x="0" y="-20" width="1000" height={yv(idealHi) + 20} />
                  </clipPath>
                </defs>
                <polyline points={line} fill="none" stroke="#3B5183" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                <polyline
                  points={line}
                  fill="none"
                  stroke={RUST}
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  clipPath="url(#above-ideal)"
                />
              </svg>
              <span className="absolute text-xs font-semibold text-muted" style={{ top: yv(idealLo) + 4, left: 8 }}>
                ideal {idealLo}–{idealHi}
              </span>
              {peak.wpm > idealHi && (
                <span className="absolute" style={{ left: x(peak.atMs), top: yv(peak.wpm) }}>
                  <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rust" />
                  <span className="absolute -top-6 left-1 text-sm font-bold text-rust">{peak.wpm}</span>
                </span>
              )}
            </div>

            {/* Kata penambal */}
            <div className="relative mt-8 h-6" aria-label={`${data.fillersMs.length} kata penambal`}>
              {data.fillersMs.map((ms, i) => (
                <span key={i} className="absolute top-0 h-5 w-[3px] rounded-full bg-rust" style={{ left: x(ms) }} />
              ))}
            </div>

            {/* Jeda panjang */}
            <div className="relative h-5">
              {data.pauses.map((p, i) => (
                <span
                  key={i}
                  className="absolute top-0 h-4 rounded-md border border-dashed border-muted"
                  style={{ left: x(p.startMs), width: `max(1.5rem, ${x(p.endMs - p.startMs)})` }}
                />
              ))}
            </div>

            {/* Pita slide */}
            <div className="relative mt-1 h-10">
              {data.slides.map((s) => (
                <span
                  key={s.no}
                  title={`Slide ${s.no}`}
                  className={`absolute top-0 flex h-10 items-center justify-center overflow-hidden rounded-lg text-sm font-semibold ${
                    s.tooShort
                      ? "border-2 border-rust bg-white"
                      : s.readPct !== undefined
                        ? "border border-dashed border-rust/50 bg-[repeating-linear-gradient(135deg,#f6e9e3_0_6px,#fff_6px_12px)] text-rust"
                        : "bg-[#E8ECF5] text-navy"
                  }`}
                  style={{ left: `calc(${x(s.startMs)} + 2px)`, width: `calc(${x(s.endMs - s.startMs)} - 4px)` }}
                >
                  {s.tooShort ? "" : s.readPct !== undefined ? `${s.no} · dibacakan ${s.readPct}%` : s.no}
                  {s.tooShort && (
                    <span aria-label={`Slide ${s.no} terlalu cepat`} className="absolute -bottom-7 grid size-5 place-items-center rounded-full bg-rust text-xs font-bold text-white">
                      !
                    </span>
                  )}
                </span>
              ))}
            </div>

            {/* Sumbu waktu */}
            <div className="relative mt-4 h-8 border-t border-warm-border">
              {minutes.map((m, i) => (
                <span
                  key={m}
                  className={`absolute top-1 text-xs text-muted ${
                    i === 0 ? "" : i === minutes.length - 1 ? "-translate-x-full" : "-translate-x-1/2"
                  }`}
                  style={{ left: x(m * 60000) }}
                >
                  {m}:00
                </span>
              ))}
              <span className="absolute -top-3 h-3 w-0.5 bg-navy" style={{ left: x(data.durationMs) }} />
              <span
                className={`absolute top-7 text-sm font-bold whitespace-nowrap text-navy ${
                  data.durationMs / span > 0.85 ? "-translate-x-full" : "-translate-x-1/2"
                }`}
                style={{ left: x(data.durationMs) }}
              >
                selesai {mss(data.durationMs)}
              </span>
            </div>
            <span className="absolute top-24 right-0 -translate-y-1 text-xs text-muted">target {mss(data.targetMs)}</span>
            <span aria-hidden="true" className="absolute top-28 right-0 bottom-14 border-r border-dashed border-warm-border" />
          </div>
        </div>
      )}

      {/* Di HP grafik perlu digeser; penanda diulang sebagai daftar supaya tetap terbaca. */}
      {!asTable && (
        <ol className="flex flex-col gap-3 sm:hidden">
          {data.markers.map((m) => (
            <li key={m.n} className="flex gap-3 rounded-[20px] bg-cream p-4">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-rust text-sm font-bold text-white">{m.n}</span>
              <div className="text-sm">
                <p className="font-bold text-rust">{m.label}</p>
                <p className="text-muted">menit {mmss(m.atMs)}</p>
                {m.quote && <p className="mt-1 text-ink">Kamu bilang: “{m.quote}”</p>}
                {m.meta && <p className="text-muted">{m.meta}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}

      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-6 bg-navy" /> Kecepatan bicara
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-[3px] rounded-full bg-rust" /> Kata penambal
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-6 rounded-md border border-dashed border-muted" /> Jeda panjang
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-6 rounded-md bg-[#E8ECF5]" /> Slide
        </li>
      </ul>
      <TableToggle asTable={asTable} onToggle={() => setAsTable((v) => !v)} />
    </section>
  );
}
