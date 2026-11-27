"use client";

import { Fragment, useState } from "react";

import { CARD, CheckDot, Chip, DeltaPill, TableToggle } from "@/components/report/report-ui";
import type { AspectItem, QaCheckId, QaTurnRow, RangeMetric, ReportGroupId } from "@/components/report/types";

const GROUP_LABEL: Record<ReportGroupId, string> = {
  deck: "Deck",
  penyampaian: "Penyampaian",
  tanya_jawab: "Tanya jawab",
};

function RangeBar({ m }: { m: RangeMetric }) {
  const pct = (v: number) => `${((Math.min(Math.max(v, m.min), m.max) - m.min) / (m.max - m.min)) * 100}%`;
  const isTick = m.idealMin === m.idealMax;
  return (
    <div className="w-full max-w-md">
      <div className="relative mt-6 h-2 rounded-full bg-[#E3DDD0]">
        {isTick ? (
          <span className="absolute -top-1.5 h-5 w-0.5 bg-muted/70" style={{ left: pct(m.idealMin) }} />
        ) : (
          <span
            className="absolute inset-y-0 rounded-full bg-butter"
            style={{ left: pct(m.idealMin), width: `calc(${pct(m.idealMax)} - ${pct(m.idealMin)})` }}
          />
        )}
        <span className="absolute top-1/2" style={{ left: pct(m.value) }}>
          <span
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
              m.warn ? "grid size-5 place-items-center bg-rust text-[0.65rem] font-bold text-white" : "size-4 bg-navy"
            }`}
          >
            {m.warn ? "!" : ""}
          </span>
          <span className={`absolute -top-7 -translate-x-1/2 text-sm font-bold ${m.warn ? "text-rust" : "text-navy"}`}>
            {m.valueLabel}
          </span>
        </span>
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted">
        <span>{formatEdge(m, m.min)}</span>
        <span>{formatEdge(m, m.max)}</span>
      </div>
      <p className="mt-1 text-sm font-semibold text-muted">{m.caption}</p>
    </div>
  );
}

/** Rentang waktu (detik besar) ditampilkan m:ss. */
function formatEdge(m: RangeMetric, v: number) {
  return m.max >= 300 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}` : String(v);
}

function AspectCard({ a }: { a: AspectItem }) {
  const m = a.metric;
  return (
    <li className="grid items-center gap-x-8 gap-y-4 px-6 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_10rem] sm:px-8">

      <div className="flex flex-col gap-1">
        <h4 className="text-lg font-bold text-ink">{a.label}</h4>
        <p className="text-base text-muted">{a.note}</p>
        {a.chips.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {a.chips.map((c) => (
              <Chip key={c}>{c}</Chip>
            ))}
          </div>
        )}
      </div>
      <div>
        {m?.kind === "range" && <RangeBar m={m} />}
        {m?.kind === "dots" && (
          <div className="flex items-center gap-2" aria-label={`${m.passed} dari ${m.total}`}>
            {Array.from({ length: m.total }, (_, i) => (
              <CheckDot key={i} ok={i < m.passed} />
            ))}
            <span className="ml-1 text-sm font-bold text-ink">
              {m.passed}/{m.total}
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 sm:justify-end">
        <span className="font-display text-5xl font-extrabold tracking-tight text-ink">{a.score}</span>
        <DeltaPill delta={a.delta} estimate={a.isEstimate} />
      </div>
    </li>
  );
}

export function ReportAspects({ aspects }: { aspects: AspectItem[] }) {
  const groups = (Object.keys(GROUP_LABEL) as ReportGroupId[]).filter((g) => aspects.some((a) => a.group === g));
  return (
    <section aria-labelledby="aspek-heading" className="flex flex-col gap-4">
      <h2 id="aspek-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Rincian aspek
      </h2>
      {groups.map((g) => (
        <div key={g} className="flex flex-col gap-3">
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">{GROUP_LABEL[g]}</h3>
          <ul className="divide-y divide-warm-border overflow-hidden rounded-[28px] bg-white">
            {aspects
              .filter((a) => a.group === g)
              .map((a) => (
                <AspectCard key={a.id} a={a} />
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

const CHECKS: { id: QaCheckId; label: string }[] = [
  { id: "inti", label: "Inti" },
  { id: "topik", label: "Topik" },
  { id: "konsisten", label: "Konsisten" },
  { id: "data", label: "Data" },
  { id: "struktur", label: "Struktur" },
  { id: "tidakMenebak", label: "Tidak menebak" },
];

const SILENCE_MAX = 8;

function SilenceBar({ sec, typical }: { sec: number; typical: number }) {
  const long = sec >= typical * 2;
  return (
    <div className="flex items-center gap-3">
      <span className="relative h-2 w-40 rounded-full bg-[#E3DDD0]">
        <span
          className={`absolute inset-y-0 left-0 rounded-full ${long ? "bg-rust" : "bg-navy"}`}
          style={{ width: `${(Math.min(sec, SILENCE_MAX) / SILENCE_MAX) * 100}%` }}
        />
        <span className="absolute -top-1 h-4 w-0.5 bg-ink/50" style={{ left: `${(typical / SILENCE_MAX) * 100}%` }} />
      </span>
      <span className={`text-sm font-semibold ${long ? "text-rust" : "text-ink"}`}>{sec} dtk</span>
    </div>
  );
}

function TurnDetail({ d }: { d: NonNullable<QaTurnRow["detail"]> }) {
  return (
    <div className="flex flex-col gap-3 bg-cream px-6 py-5">
      <p className="text-base font-bold text-ink">Pertanyaan: “{d.question}”</p>
      <p className="text-base text-muted">Jawabanmu: “{d.answer}”</p>
      <div className="max-w-xl rounded-[20px] bg-butter p-4 text-base text-ink">
        <p className="font-bold">Coba susun begini:</p>
        {d.suggestion.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}

export function ReportQaTurns({
  summary,
  typicalSilenceSec,
  turns,
}: {
  summary: string;
  typicalSilenceSec: number;
  turns: QaTurnRow[];
}) {
  const [open, setOpen] = useState<string | null>(turns.find((t) => t.detail)?.id ?? null);
  const [asTable, setAsTable] = useState(false);
  const failed = (t: QaTurnRow) => CHECKS.filter((c) => !t.checks[c.id]).length >= 2;

  return (
    <section aria-labelledby="giliran-heading" className={`${CARD} flex flex-col gap-4`}>
      <h2 id="giliran-heading" className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Tanya jawab per giliran
      </h2>
      <p className="text-base text-muted">{summary}</p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[52rem] table-fixed text-left">
          <colgroup>
            <col className="w-40" />
            {CHECKS.map((c) => (
              <col key={c.id} className="w-28" />
            ))}
            <col />
          </colgroup>
          <thead className="text-sm text-muted">
            <tr className="border-b border-warm-border">
              <th className="py-3 font-medium">Giliran</th>
              {CHECKS.map((c) => (
                <th key={c.id} className="py-3 text-center font-medium whitespace-nowrap">
                  {c.label}
                </th>
              ))}
              <th className="py-3 pl-4 font-medium">Diam sebelum jawab (garis = biasanya {typicalSilenceSec} dtk)</th>
            </tr>
          </thead>
          <tbody>
            {turns.map((t) => {
              const bad = failed(t);
              const isOpen = open === t.id && t.detail;
              return (
                <Fragment key={t.id}>
                  <tr id={`giliran-${t.id.replace("#", "")}`} className={`border-b border-warm-border scroll-mt-6 ${isOpen ? "bg-cream" : ""}`}>
                    <th scope="row" className="py-4 pl-2">
                      <span className="flex items-center gap-2">
                        {t.detail ? (
                          <button
                            type="button"
                            aria-expanded={!!isOpen}
                            onClick={() => setOpen(isOpen ? null : t.id)}
                            className={`font-display text-xl font-extrabold underline-offset-4 hover:underline ${bad ? "text-rust" : "text-ink"}`}
                          >
                            {t.id}
                          </button>
                        ) : (
                          <span className={`font-display text-xl font-extrabold ${bad ? "text-rust" : "text-ink"}`}>{t.id}</span>
                        )}
                        {t.isFollowup && <span className="rounded-md bg-butter px-2 py-0.5 text-xs font-bold text-ink">Lanjutan</span>}
                      </span>
                    </th>
                    {CHECKS.map((c) => (
                      <td key={c.id} className="py-4 text-center">
                        {asTable ? (
                          <span className={t.checks[c.id] ? "text-ink" : "font-semibold text-rust"}>{t.checks[c.id] ? "Ya" : "Belum"}</span>
                        ) : (
                          <CheckDot ok={t.checks[c.id]} label={c.label} />
                        )}
                      </td>
                    ))}
                    <td className="py-4 pl-4">
                      {asTable ? `${t.silenceSec} dtk` : <SilenceBar sec={t.silenceSec} typical={typicalSilenceSec} />}
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-warm-border">
                      <td colSpan={CHECKS.length + 2} className="p-0">
                        <TurnDetail d={t.detail!} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <TableToggle asTable={asTable} onToggle={() => setAsTable((v) => !v)} />
    </section>
  );
}
