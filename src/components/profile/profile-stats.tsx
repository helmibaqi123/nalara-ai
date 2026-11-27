"use client";

import Link from "next/link";
import { useState } from "react";

import type { ImprovementAspect, LatestScoreData } from "@/components/dashboard/types";
import { formatDayMonth } from "@/components/profile/format";
import type { AspectTrend } from "@/components/profile/types";

const CARD = "rounded-[28px] bg-white p-6 shadow-[0_8px_24px_rgba(30,36,51,0.06)] sm:p-8";

export function LatestScoreTile({ data }: { data: LatestScoreData }) {
  return (
    <article className="flex min-h-72 flex-col justify-between rounded-[28px] bg-navy p-6 text-white sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-medium">Skor terakhir</h3>
        {data.deltaFromPrevious !== null && data.deltaFromPrevious !== 0 && (
          <span className="rotate-2 rounded-full bg-butter px-3.5 py-1 font-display text-sm font-extrabold text-ink">
            {data.deltaFromPrevious > 0 ? "+" : ""}
            {data.deltaFromPrevious} dari sesi lalu
          </span>
        )}
      </div>
      <p className="font-display text-[7rem] leading-none font-extrabold tracking-tight sm:text-[9rem]">
        {data.score}
      </p>
      <p className="text-sm font-medium text-white/90">
        {data.roleLabel} · {data.themeLabel} · {formatDayMonth(data.createdAt)}
      </p>
    </article>
  );
}

// Koordinat grafik dalam satuan viewBox.
const W = 600;
const H = 250;
const PAD = { left: 40, right: 24, top: 24, bottom: 36 };
const yOf = (score: number) => PAD.top + ((100 - score) / 100) * (H - PAD.top - PAD.bottom);

export function AspectTrendCard({ trends }: { trends: AspectTrend[] }) {
  const [aspectId, setAspectId] = useState(trends[0]?.aspectId ?? "");
  const [asTable, setAsTable] = useState(false);
  const trend = trends.find((t) => t.aspectId === aspectId) ?? trends[0];
  if (!trend) return null;

  const pts = trend.points;
  const step = pts.length > 1 ? (W - PAD.left - PAD.right - 40) / (pts.length - 1) : 0;
  const xOf = (i: number) => PAD.left + 20 + i * step;
  const diff = pts.length > 1 ? pts[pts.length - 1].score - pts[0].score : 0;
  const summary =
    diff > 0
      ? `Naik ${diff} poin dalam ${pts.length} sesi terakhir.`
      : diff < 0
        ? `Turun ${-diff} poin dalam ${pts.length} sesi terakhir.`
        : `Stabil dalam ${pts.length} sesi terakhir.`;

  return (
    <article className={`${CARD} flex flex-col gap-3`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink">Perkembangan per aspek</h3>
        <select
          aria-label="Pilih aspek"
          value={trend.aspectId}
          onChange={(e) => setAspectId(e.target.value)}
          className="min-h-11 rounded-2xl border-[1.5px] border-warm-border bg-white px-4 pr-9 text-sm font-medium text-ink focus:border-navy focus:outline-3 focus:outline-navy/20"
        >
          {trends.map((t) => (
            <option key={t.aspectId} value={t.aspectId}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm text-muted">{summary}</p>

      {asTable ? (
        <table className="mt-2 w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2 font-medium">Tanggal</th>
              <th className="py-2 font-medium">Skor {trend.label.toLowerCase()}</th>
            </tr>
          </thead>
          <tbody>
            {pts.map((p) => (
              <tr key={p.date} className="border-t border-warm-border">
                <td className="py-2">{formatDayMonth(p.date)}</td>
                <td className="py-2 font-semibold">{p.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <svg
          role="img"
          aria-label={`Grafik skor ${trend.label}: ${pts.map((p) => `${formatDayMonth(p.date)} ${p.score}`).join(", ")}`}
          viewBox={`0 0 ${W} ${H}`}
          className="mt-2 w-full"
        >
          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={W - PAD.right} y1={yOf(v)} y2={yOf(v)} stroke="#E3DDD0" />
              <text x={PAD.left - 10} y={yOf(v) + 4} textAnchor="end" fontSize="12" fill="#626B80">
                {v}
              </text>
            </g>
          ))}
          <polyline
            points={pts.map((p, i) => `${xOf(i)},${yOf(p.score)}`).join(" ")}
            fill="none"
            stroke="#3B5183"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {pts.map((p, i) => (
            <g key={p.date}>
              <circle cx={xOf(i)} cy={yOf(p.score)} r="4" fill="#3B5183" />
              <text x={xOf(i)} y={yOf(p.score) - 12} textAnchor="middle" fontSize="13" fontWeight="700" fill="#202534">
                {p.score}
              </text>
              <text x={xOf(i)} y={H - 10} textAnchor="middle" fontSize="12" fill="#626B80">
                {formatDayMonth(p.date)}
              </text>
            </g>
          ))}
        </svg>
      )}

      <button
        type="button"
        onClick={() => setAsTable((v) => !v)}
        className="self-start text-sm font-medium text-navy underline underline-offset-4"
      >
        {asTable ? "Lihat sebagai grafik" : "Lihat sebagai tabel"}
      </button>
    </article>
  );
}

export function ImprovementList({
  aspects,
  reportHref,
}: {
  aspects: ImprovementAspect[];
  reportHref: string | null;
}) {
  const weakest = [...aspects].sort((a, b) => a.score - b.score).slice(0, 3);
  if (weakest.length === 0) return null;

  return (
    <article className={CARD}>
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink">Paling perlu dilatih</h3>
      <ul className="mt-4 flex flex-col gap-3">
        {weakest.map((a) => (
          <li key={a.aspectId} className="grid items-center gap-2 sm:grid-cols-[minmax(0,16rem)_minmax(0,24rem)_auto] sm:gap-6">
            <span className="font-semibold text-ink">
              {a.label} · {a.score}
              {a.isEstimate && <span className="ml-1 text-xs font-medium text-muted">(perkiraan)</span>}
            </span>
            <span
              role="meter"
              aria-label={`Skor ${a.label}`}
              aria-valuenow={a.score}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-[#E8ECF5]"
            >
              <span className="block h-full rounded-full bg-navy" style={{ width: `${a.score}%` }} />
            </span>
            {reportHref && (
              <Link href={reportHref} className="text-sm font-medium text-navy underline underline-offset-4">
                Lihat laporan terakhir
              </Link>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}
