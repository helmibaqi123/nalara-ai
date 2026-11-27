"use client";

// Laporan latihan. Susunan dan gaya mengikuti desain frontend (report/report-view): kartu skor navy, skor per kelompok,
// "Kenapa {skor}?", jalannya presentasi, rincian aspek, tanya jawab per giliran, saran bernomor, transkrip.
// Semua angka berasal dari Report (dihitung backend). Skor kelompok = rata-rata skor aspek berbobot, sehingga
// jumlah kontribusi kelompok sama dengan skor total. Tidak ada perbandingan "naik/turun" antarpercobaan.
import { useState } from "react";

import { CARD, Chip, TableToggle } from "@/components/report/report-ui";
import type { AspectScore, Evidence, GroupId, ReportViewProps } from "@/components/types";
import { useCountUp } from "@/components/use-count-up";

/** Muncul bertahap: tiap bagian sedikit lebih lambat dari sebelumnya. */
const stagger = (index: number) => ({ animationDelay: `${index * 70}ms` });

function TotalScore({ value }: { value: number }) {
  const shown = useCountUp(value);
  return (
    <span className="font-display text-7xl leading-none font-extrabold tracking-tight tabular-nums sm:text-8xl">
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

const GROUPS: { id: GroupId; label: string }[] = [
  { id: "tanya_jawab", label: "Tanya jawab" },
  { id: "penyampaian", label: "Penyampaian" },
  { id: "slide", label: "Slide" },
];

const percent = (value: number) => `${Number((value * 100).toFixed(1))}%`;
const fmt1 = (n: number) => n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// m:ss, sama dengan formatClock di features/recording/media.
function clock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, "0")}`;
}

function evidencePrefix(item: Evidence): string {
  return [item.slide_no ? `Slide ${item.slide_no}` : null, item.at_ms != null ? clock(item.at_ms) : null].filter(Boolean).join(" · ");
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className={`${CARD} group`}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-display text-xl font-extrabold tracking-tight text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-muted transition group-open:rotate-180">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  );
}

function ScoreBar({ score }: { score: number }) {
  return (
    <span aria-hidden="true" className="block h-2 w-full max-w-md overflow-hidden rounded-full bg-[#E3DDD0]">
      <span className="animate-grow-x block h-full rounded-full bg-navy" style={{ width: `${Math.min(100, Math.max(0, score))}%`, animationDelay: "150ms" }} />
    </span>
  );
}

function AspectRow({ aspect }: { aspect: AspectScore }) {
  const estimate = aspect.is_estimate && !aspect.label.includes("perkiraan");
  return (
    <li
      id={`aspek-${aspect.aspect_id}`}
      className="grid scroll-mt-6 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 px-5 py-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_6rem] sm:gap-x-8 sm:px-7"
    >
      <div className="order-1 flex min-w-0 flex-col gap-1">
        <h4 className="flex flex-wrap items-center gap-2 text-base font-bold break-words text-ink">
          {aspect.label}
          {estimate && <span className="rounded-full bg-butter px-2.5 py-0.5 text-xs font-bold text-ink">perkiraan</span>}
        </h4>
        {aspect.evidence.length > 0 && (
          <ul className="mt-2 flex flex-col items-start gap-2">
            {aspect.evidence.map((item, index) => {
              const prefix = evidencePrefix(item);
              return (
                <li key={index} className="max-w-full rounded-2xl bg-navy-tint px-3 py-1.5 text-sm break-words text-navy">
                  {prefix && <span className="font-bold">{prefix} · </span>}
                  {item.text}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="order-3 col-span-2 flex flex-col gap-2 sm:order-2 sm:col-span-1">
        {aspect.score !== null && <ScoreBar score={aspect.score} />}
        <p className="text-sm font-semibold text-muted">Bobot {percent(aspect.weight)}</p>
      </div>
      <p className="order-2 self-start text-right sm:order-3 sm:self-center">
        {aspect.score === null ? (
          <span className="text-sm font-semibold text-muted sm:text-base">Tidak bisa diukur</span>
        ) : (
          <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums text-ink sm:text-3xl">{Math.round(aspect.score)}</span>
        )}
      </p>
    </li>
  );
}

/** Bukti yang punya menit, diletakkan di garis waktu presentasi. */
function Timeline({ report, labels }: { report: ReportViewProps["report"]; labels: Map<string, string> }) {
  const markers = report.aspects
    .flatMap((aspect) => aspect.evidence.filter((e) => e.at_ms != null).map((e) => ({ aspect: aspect.aspect_id, e })))
    .sort((a, b) => (a.e.at_ms ?? 0) - (b.e.at_ms ?? 0))
    .map((m, i) => ({ ...m, n: i + 1 }));
  const [active, setActive] = useState<number | null>(markers[0]?.n ?? null);
  const span = Math.max(report.info.duration_ms, ...markers.map((m) => m.e.at_ms ?? 0), 1);
  const x = (ms: number) => `${(Math.min(ms, span) / span) * 100}%`;
  const minutes = Array.from({ length: Math.floor(span / 60_000) + 1 }, (_, i) => i);
  const activeMarker = markers.find((m) => m.n === active);

  return (
    <section aria-labelledby="timeline-heading" className={`${CARD} flex flex-col gap-4`}>
      <h2 id="timeline-heading" className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
        Jalannya presentasi
      </h2>
      <p className="text-base text-muted">
        Info (tidak dinilai): Tempo bicara {Math.round(report.info.wpm)} kata per menit · Durasi presentasi {clock(report.info.duration_ms)}
      </p>

      {markers.length > 0 && (
        <>
          <div className="hidden overflow-x-auto pb-2 sm:block">
            <div className="relative min-w-[36rem] pt-28">
              {activeMarker && (
                <div
                  key={activeMarker.n}
                  className="animate-pop-in absolute top-0 z-10 w-72 -translate-x-1/2 rounded-[20px] bg-white p-4 text-sm shadow-[0_8px_24px_rgba(30,36,51,0.14)]"
                  style={{ left: `clamp(9rem, ${x(activeMarker.e.at_ms ?? 0)}, calc(100% - 9rem))` }}
                >
                  <p className="font-semibold text-rust">{labels.get(activeMarker.aspect) ?? activeMarker.aspect}</p>
                  <p className="mt-1 break-words text-ink">{activeMarker.e.text}</p>
                </div>
              )}
              <div className="relative h-10 rounded-lg bg-navy-tint">
                {markers.map((m) => (
                  <button
                    key={m.n}
                    type="button"
                    onClick={() => setActive(active === m.n ? null : m.n)}
                    aria-pressed={active === m.n}
                    aria-label={`Penanda ${m.n}, menit ${clock(m.e.at_ms ?? 0)}`}
                    className={`press absolute top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-sm font-bold text-white ring-2 ring-white hover:scale-110 ${
                      active === m.n ? "bg-ink" : "bg-rust"
                    }`}
                    style={{ left: x(m.e.at_ms ?? 0) }}
                  >
                    {m.n}
                  </button>
                ))}
              </div>
              <div className="relative mt-2 h-6">
                {minutes.map((m, i) => (
                  <span
                    key={m}
                    className={`absolute top-0 text-xs text-muted ${i === 0 ? "" : i === minutes.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
                    style={{ left: x(m * 60_000) }}
                  >
                    {m}:00
                  </span>
                ))}
              </div>
            </div>
          </div>

          <ol className="flex flex-col gap-3 sm:hidden">
            {markers.map((m) => (
              <li key={m.n} className="flex gap-3 rounded-[20px] bg-cream p-4">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-rust text-sm font-bold text-white">{m.n}</span>
                <div className="min-w-0 text-sm">
                  <p className="font-bold text-rust">{labels.get(m.aspect) ?? m.aspect}</p>
                  <p className="text-muted">menit {clock(m.e.at_ms ?? 0)}</p>
                  <p className="mt-1 break-words text-ink">{m.e.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

export function ReportView({ report }: ReportViewProps) {
  const [whyTable, setWhyTable] = useState(false);
  const labels = new Map(report.aspects.map((aspect) => [aspect.aspect_id, aspect.label]));
  const total = Math.round(report.total_score);

  const groups = GROUPS.map((group) => {
    const measured = report.aspects.filter((a) => a.group === group.id && a.score !== null);
    const weight = measured.reduce((sum, a) => sum + a.weight, 0);
    const score = weight > 0 ? measured.reduce((sum, a) => sum + (a.score ?? 0) * a.weight, 0) / weight : null;
    return { ...group, weight, score };
  });
  const scored = groups.filter((g) => g.score !== null && g.weight > 0);

  return (
    <article className="flex flex-col gap-8 break-words">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Laporan latihanmu</h1>
      </header>

      {/* Skor total, skor per kelompok, catatan penguji */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section data-nav-theme="dark" className="animate-fade-up relative flex min-h-56 flex-col justify-between gap-6 overflow-hidden rounded-[24px] bg-navy p-6 text-white sm:min-h-64 sm:p-8 lg:min-h-72">
          {/* Lingkaran hiasan seperti kartu skor di desain frontend. */}
          <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border-[28px] border-white/5" />
          <span aria-hidden="true" className="pointer-events-none absolute -right-6 -bottom-16 size-40 rounded-full bg-butter/10" />
          <h2 className="relative text-base font-medium">Skor total</h2>
          <p className="relative flex items-end gap-4">
            <TotalScore value={total} />
            <span className="pb-2 text-base font-medium">dari 100</span>
          </p>
        </section>

        <div className="flex flex-col gap-5">
          <section aria-label="Skor per kelompok" className={`${CARD} animate-fade-up grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-5`} style={stagger(1)}>
            {groups.map((g) => (
              <div key={g.id} className="flex flex-col items-center gap-1 text-center lg:flex-row lg:justify-between lg:text-left">
                <span className="text-sm font-semibold text-muted sm:text-base">{g.label}</span>
                {g.score === null ? (
                  <span className="text-sm font-semibold text-muted">Tidak bisa diukur</span>
                ) : (
                  <span className="font-display text-3xl font-extrabold tracking-tight tabular-nums text-ink">{Math.round(g.score)}</span>
                )}
              </div>
            ))}
          </section>
          <section className={`${CARD} animate-fade-up`} style={stagger(2)}>
            <h2 className="text-base font-semibold text-muted">Catatan penguji</h2>
            <p className="mt-2 font-serif text-base leading-snug text-ink italic">{report.summary}</p>
          </section>
        </div>
      </div>

      {/* Kenapa skornya segini */}
      <section className={`${CARD} animate-fade-up flex flex-col gap-4`} style={stagger(3)}>
        <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">Kenapa {total}?</h2>
        <p className="text-base text-muted">
          Bobot {report.weights.basis === "rubrik" ? "dari rubrik" : "dari penalaran tim"}: {report.weights.source}
        </p>
        {whyTable ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[26rem] text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="py-2 font-medium">Kelompok</th>
                  <th className="py-2 font-medium">Skor</th>
                  <th className="py-2 font-medium">Bobot</th>
                  <th className="py-2 font-medium">Kontribusi</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <tr key={g.id} className="border-t border-warm-border">
                    <td className="py-2 font-semibold">{g.label}</td>
                    <td className="py-2">{g.score === null ? "Tidak bisa diukur" : Math.round(g.score)}</td>
                    <td className="py-2">{percent(g.weight)}</td>
                    <td className="py-2">{g.score === null ? "–" : fmt1(g.score * g.weight)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-2">
            {scored.map((g, index) => (
              <div key={g.id} className="flex min-w-0 flex-col gap-2" style={{ flexGrow: g.weight, flexBasis: 0 }}>
                <span aria-hidden="true" className="block h-6 overflow-hidden rounded-xl bg-navy-tint">
                  <span className="animate-grow-x block h-full bg-navy" style={{ width: `${g.score}%`, animationDelay: `${300 + index * 120}ms` }} />
                </span>
                <span className="text-sm font-medium text-muted">
                  {g.label} {Math.round(g.score ?? 0)} × {percent(g.weight)} = {fmt1((g.score ?? 0) * g.weight)}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="text-sm text-muted">Skor total = jumlah (skor aspek × bobot). Aspek yang tidak terukur dibagi ulang bobotnya.</p>
        <TableToggle asTable={whyTable} onToggle={() => setWhyTable((v) => !v)} />
      </section>

      <Timeline report={report} labels={labels} />

      {/* Rincian aspek per kelompok */}
      <section aria-labelledby="aspek-heading" className="flex flex-col gap-4">
        <h2 id="aspek-heading" className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
          Rincian aspek
        </h2>
        {GROUPS.map((group) => {
          const aspects = report.aspects.filter((aspect) => aspect.group === group.id);
          if (aspects.length === 0) return null;
          return (
            <div key={group.id} className="flex flex-col gap-3">
              <h3 className="mt-2 font-display text-xl font-extrabold tracking-tight text-ink">
                {group.label}{" "}
                <span className="text-base font-semibold text-muted">· bobot {percent(report.weights.groups[group.id])}</span>
              </h3>
              <ul className="divide-y divide-warm-border overflow-hidden rounded-[24px] bg-white">
                {aspects.map((aspect) => (
                  <AspectRow key={aspect.aspect_id} aspect={aspect} />
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {/* Tanya jawab per giliran */}
      {report.qa_turns.length > 0 && (
        <section aria-labelledby="giliran-heading" className={`${CARD} flex flex-col gap-4`}>
          <h2 id="giliran-heading" className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            Tanya jawab
          </h2>
          <ol className="flex flex-col divide-y divide-warm-border">
            {report.qa_turns.map((turn) => (
              <li key={turn.seq} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-extrabold text-ink">#{turn.seq}</span>
                  {turn.is_followup && <span className="rounded-md bg-butter px-2 py-0.5 text-xs font-bold text-ink">lanjutan</span>}
                </p>
                <p className="text-base font-bold text-ink">Pertanyaan {turn.seq}: “{turn.question_text}”</p>
                <p className="text-base text-muted">
                  {turn.answer_text ? `Jawabanmu: “${turn.answer_text}”` : "(tidak ada ucapan yang terbaca)"}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Saran latihan berikutnya */}
      {report.advice.length > 0 && (
        <section aria-labelledby="saran-heading" className="flex flex-col gap-4">
          <h2 id="saran-heading" className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            Yang perlu dilatih
          </h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {report.advice.map((item, index) => (
              <li key={item.aspect_id} className={`${CARD} lift flex flex-col items-start gap-3`}>
                <span aria-hidden="true" className="font-display text-3xl leading-none font-extrabold text-rust">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-base font-semibold text-ink">{item.advice}</p>
                {item.example_from_user && (
                  <div className="w-full rounded-[20px] bg-butter p-4 text-base text-ink">
                    <p className="font-bold">Susunan ulang jawabanmu:</p>
                    <p>“{item.example_from_user}”</p>
                  </div>
                )}
                <Chip href={`#aspek-${item.aspect_id}`}>{labels.get(item.aspect_id) ?? item.aspect_id}</Chip>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Transkrip */}
      <section aria-labelledby="transkrip-heading" className="flex flex-col gap-4">
        <h2 id="transkrip-heading" className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
          Transkrip
        </h2>
        <Accordion title="Transkrip presentasi">
          <p className="text-base whitespace-pre-line text-ink">{report.transcript.presentation}</p>
        </Accordion>
      </section>

      <footer className="flex flex-col gap-1">
        <p className="text-sm text-muted">{report.disclaimer}</p>
      </footer>
    </article>
  );
}
