"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

import { EditorialAccordion } from "@/components/report/accordion";
import { EditorialAspectRow } from "@/components/report/aspect-visuals";
import { PresentationMetrics } from "@/components/report/presentation-metrics";
import { GENERAL_PRACTICE_TIPS, isGenericAdvice } from "@/components/report/recommendations";
import { TableToggle } from "@/components/report/report-ui";
import type { Evidence, GroupId, ReportViewProps } from "@/components/types";
import { useCountUp } from "@/components/use-count-up";

type ReportTab = "ringkasan" | "aspek" | "tanya_jawab" | "transkrip";

const TABS: { id: ReportTab; label: string }[] = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "aspek", label: "Rincian aspek" },
  { id: "tanya_jawab", label: "Tanya jawab" },
  { id: "transkrip", label: "Transkrip" },
];

const GROUPS: { id: GroupId; label: string }[] = [
  { id: "tanya_jawab", label: "Tanya jawab" },
  { id: "penyampaian", label: "Penyampaian" },
  { id: "slide", label: "Slide" },
];

const percent = (value: number) => `${Number((value * 100).toFixed(1))}%`;
const fmt1 = (n: number) => n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function CategoryIcon({ id }: { id: GroupId }) {
  if (id === "tanya_jawab") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4.5 shrink-0 text-navy">
        <path
          d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V15A2.5 2.5 0 0 1 5 12.5v-6Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "penyampaian") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4.5 shrink-0 text-navy">
        <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.75" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4.5 shrink-0 text-navy">
      <rect x="3" y="4.5" width="18" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 20h8M12 17v3M7.5 9.5h9M7.5 13h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** Dial skor bundar bersih langsung di atas latar cream tanpa kotak luar maupun elemen berlebih. */
function RadialTotalScore({ value, headingId }: { value: number; headingId: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  const shown = useCountUp(clamped, 700);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, [clamped]);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = drawn ? circumference * (1 - clamped / 100) : circumference;
  const targetDeg = drawn ? (clamped / 100) * 360 : 0;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative grid size-44 shrink-0 place-items-center sm:size-48 md:size-52">
        <svg viewBox="0 0 160 160" className="size-full overflow-visible" aria-hidden="true">
          <g transform="rotate(-90 80 80)">
            <circle cx="80" cy="80" r={radius} fill="none" stroke="#E6E0D3" strokeWidth="7" />
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-[stroke-dashoffset] duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            />
          </g>
          {clamped > 0 && (
            <g
              style={{ transform: `rotate(${targetDeg}deg)`, transformOrigin: "80px 80px" }}
              className="transition-transform duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            >
              <circle cx="80" cy="16" r="4.5" fill="var(--color-butter)" stroke="var(--color-navy)" strokeWidth="2.25" />
            </g>
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-[3.4rem] leading-none font-extrabold tracking-tight tabular-nums text-navy sm:text-[3.85rem]">
            <span aria-hidden="true">{shown}</span>
            <span className="sr-only">{clamped}</span>
          </span>
          <span className="mt-1 text-xs font-semibold tabular-nums text-muted">/100</span>
        </div>
      </div>

      <h2 id={headingId} className="text-sm font-semibold text-muted">
        Skor total
      </h2>
    </div>
  );
}

/** Mengambil bukti dari aspek kelompok tanya jawab yang merujuk ke nomor pertanyaan tertentu. */
function evidenceForQuestion(report: ReportViewProps["report"], seq: number): { aspectLabel: string; item: Evidence }[] {
  const prefix = `Pertanyaan ${seq}:`;
  return report.aspects
    .filter((aspect) => aspect.group === "tanya_jawab")
    .flatMap((aspect) =>
      aspect.evidence
        .filter((item) => item.text.startsWith(prefix))
        .map((item) => ({
          aspectLabel: aspect.label,
          item: { ...item, text: item.text.slice(prefix.length).trim() },
        })),
    );
}

/** Dashboard evaluasi Editorial × Soft Bento: ringkasan skor di atas, progressive disclosure lewat tab. */
export function ReportView({ report }: ReportViewProps) {
  const [tab, setTab] = useState<ReportTab>("ringkasan");
  const [whyTable, setWhyTable] = useState(false);
  const [underline, setUnderline] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<ReportTab, HTMLButtonElement | null>>({
    ringkasan: null,
    aspek: null,
    tanya_jawab: null,
    transkrip: null,
  });
  const pendingScrollId = useRef<string | null>(null);
  const uid = useId();

  const labels = new Map(report.aspects.map((aspect) => [aspect.aspect_id, aspect.label]));
  const aspectById = new Map(report.aspects.map((aspect) => [aspect.aspect_id, aspect]));
  const total = Math.round(report.total_score);

  const groups = GROUPS.map((group) => {
    const measured = report.aspects.filter((a) => a.group === group.id && a.score !== null);
    const weight = measured.reduce((sum, a) => sum + a.weight, 0);
    const score = weight > 0 ? measured.reduce((sum, a) => sum + (a.score ?? 0) * a.weight, 0) / weight : null;
    return { ...group, weight, score };
  });
  const scored = groups.filter((g) => g.score !== null && g.weight > 0);

  const syncUnderline = useCallback(() => {
    const btn = tabRefs.current[tab];
    const list = tablistRef.current;
    if (!btn || !list) return;
    setUnderline({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [tab]);

  useEffect(() => {
    const frame = requestAnimationFrame(syncUnderline);
    const list = tablistRef.current;
    const observer = typeof ResizeObserver !== "undefined" && list ? new ResizeObserver(syncUnderline) : null;
    if (observer && list) observer.observe(list);
    window.addEventListener("resize", syncUnderline);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", syncUnderline);
    };
  }, [syncUnderline]);

  useEffect(() => {
    if (tab !== "aspek" || !pendingScrollId.current) return;
    const targetId = pendingScrollId.current;
    pendingScrollId.current = null;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      if (!target) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [tab]);

  function jumpToAspect(aspectId: string) {
    pendingScrollId.current = `aspek-${aspectId}`;
    setTab("aspek");
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % TABS.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = TABS[nextIndex].id;
    setTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  }

  const panelId = `${uid}-panel`;

  return (
    <article className="flex flex-col gap-7 break-words">
      {/* Ikhtisar skor editorial 35% kiri (radial) / 65% kanan (kategori & catatan penguji) */}
      <section aria-labelledby={`${uid}-score-heading`} className="animate-fade-up flex flex-col gap-6 pt-1">
        <div className="grid gap-7 md:grid-cols-[minmax(0,7fr)_minmax(0,13fr)] md:items-center md:gap-8 lg:gap-10">
          {/* Kiri (~35%): dial skor radial terpusat */}
          <div className="flex items-center justify-center py-1">
            <RadialTotalScore value={total} headingId={`${uid}-score-heading`} />
          </div>

          {/* Kanan (~65%): skor per kategori + catatan penguji */}
          <div className="flex min-w-0 flex-col gap-5">
            <div aria-label="Skor per kategori" className="flex flex-col gap-4">
              {groups.map((g, index) => {
                const rounded = g.score === null ? null : Math.round(g.score);
                return (
                  <div key={g.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink sm:text-[0.9375rem]">
                        <CategoryIcon id={g.id} />
                        <span>{g.label}</span>
                      </span>
                      {rounded === null ? (
                        <span className="text-xs font-semibold text-muted">Tidak terukur</span>
                      ) : (
                        <span className="font-display text-xl font-extrabold tracking-tight tabular-nums text-ink">
                          {rounded}
                        </span>
                      )}
                    </div>
                    <span aria-hidden="true" className="block h-2 w-full overflow-hidden rounded-full bg-[#E6E0D3]">
                      {rounded !== null && (
                        <span
                          className="animate-grow-x block h-full rounded-full bg-navy"
                          style={{
                            width: `${Math.min(100, Math.max(0, g.score ?? 0))}%`,
                            animationDuration: "650ms",
                            animationDelay: `${index * 80}ms`,
                          }}
                        />
                      )}
                    </span>
                  </div>
                );
              })}
            </div>

            {report.summary && (
              <div className="border-t border-warm-border pt-4">
                <div className="border-l-2 border-rust/55 pl-3.5">
                  <h3 className="text-xs font-medium text-muted">Catatan penguji</h3>
                  <p className="mt-1 font-serif text-[1.03125rem] leading-relaxed text-ink italic">{report.summary}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Akordeon ringkas perhitungan & bobot skor */}
        <div className="rounded-[18px] border border-warm-border/80 bg-white px-5 py-1 shadow-[0_2px_10px_rgba(30,36,51,0.03)]">
          {/* Dasar bobot selalu terlihat; hanya rincian hitungannya yang dilipat. */}
          <p className="pt-3 pb-1 text-sm text-muted">
            Bobot {report.weights.basis === "rubrik" ? "dari rubrik" : "dari penalaran tim"}: {report.weights.source}
          </p>
          <EditorialAccordion
            triggerClassName="py-2 text-sm font-semibold text-navy hover:text-navy-deep"
            summary={<span>Bagaimana skor dihitung?</span>}
            panelClassName="border-t border-warm-border/70 pb-4 pt-3.5"
          >
            <div className="flex flex-col gap-4">
              {whyTable ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[26rem] text-left text-sm">
                    <thead className="border-b border-warm-border text-muted">
                      <tr>
                        <th className="py-2 pr-4 font-semibold">Kategori</th>
                        <th className="py-2 pr-4 font-semibold">Skor</th>
                        <th className="py-2 pr-4 font-semibold">Bobot</th>
                        <th className="py-2 font-semibold">Kontribusi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-warm-border">
                      {groups.map((g) => (
                        <tr key={g.id}>
                          <td className="py-2.5 pr-4 font-semibold text-ink">{g.label}</td>
                          <td className="py-2.5 pr-4 tabular-nums text-ink">
                            {g.score === null ? "Tidak bisa diukur" : Math.round(g.score)}
                          </td>
                          <td className="py-2.5 pr-4 tabular-nums text-muted">{percent(g.weight)}</td>
                          <td className="py-2.5 font-semibold tabular-nums text-ink">
                            {g.score === null ? "–" : fmt1(g.score * g.weight)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-navy-tint" aria-hidden="true">
                    {scored.map((g, index) => (
                      <div
                        key={g.id}
                        className="relative h-full border-r border-white last:border-r-0"
                        style={{ flexGrow: g.weight, flexBasis: 0 }}
                      >
                        <span
                          className="block h-full bg-navy"
                          style={{
                            width: `${g.score ?? 0}%`,
                            opacity: index === 0 ? 1 : index === 1 ? 0.78 : 0.56,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {groups.map((g) => (
                      <div key={g.id} className="flex flex-col gap-0.5 text-sm">
                        <span className="font-semibold text-ink">{g.label}</span>
                        {g.score === null ? (
                          <span className="text-xs text-muted">Tidak terukur · bobot dibagi ulang</span>
                        ) : (
                          <span className="text-xs tabular-nums text-muted">
                            Skor {Math.round(g.score)} × bobot {percent(g.weight)} ={" "}
                            <strong className="font-semibold text-ink">{fmt1(g.score * g.weight)} poin</strong>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-warm-border/70 pt-3">
                <p className="text-xs leading-relaxed text-muted">
                  Skor total = jumlah (skor aspek × bobot). Aspek yang tidak terukur dibagi ulang bobotnya.
                </p>
                <TableToggle asTable={whyTable} onToggle={() => setWhyTable((v) => !v)} />
              </div>
            </div>
          </EditorialAccordion>
        </div>
      </section>

      {/* Navigasi tab minimalis dengan indikator garis bawah bergerak */}
      <div>
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Bagian laporan"
          className="relative flex gap-2 overflow-x-auto border-b border-warm-border sm:gap-4"
        >
          {TABS.map((item, idx) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                id={`${uid}-tab-${item.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={panelId}
                tabIndex={active ? 0 : -1}
                onClick={() => setTab(item.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`relative shrink-0 rounded-t-xl px-3.5 py-3 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:text-base ${
                  active ? "text-navy" : "text-muted hover:bg-navy-tint/45 hover:text-ink"
                }`}
              >
                {item.label}
                {item.id === "tanya_jawab" && report.qa_turns.length > 0 && (
                  <span className="ml-1.5 text-xs font-medium tabular-nums text-muted">
                    ({report.qa_turns.length})
                  </span>
                )}
              </button>
            );
          })}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 h-[2.5px] rounded-full bg-navy transition-[left,width] duration-200 ease-out motion-reduce:transition-none"
            style={{ left: underline.left, width: underline.width }}
          />
        </div>

        {/* Panel aktif */}
        <div
          key={tab}
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${tab}`}
          className="animate-fade-in pt-6"
        >
          {tab === "ringkasan" && (
            <div className="flex flex-col gap-8">
              {/* Rekomendasi latihan dalam tata letak Editorial List bersih tanpa card maupun latar sorotan */}
              {report.advice.length > 0 && (
                <section aria-labelledby="saran-heading" className="flex flex-col gap-3">
                  <h2 id="saran-heading" className="font-display text-xl font-extrabold tracking-tight text-ink">
                    Yang perlu dilatih
                  </h2>
                  <ol className="flex flex-col divide-y divide-warm-border border-y border-warm-border">
                    {report.advice.map((item, index) => {
                      const aspect = aspectById.get(item.aspect_id);
                      const aspectLabel = aspect?.label ?? item.aspect_id;
                      const aspectScore = aspect?.score != null ? Math.round(aspect.score) : null;
                      const generic = isGenericAdvice(item.advice);
                      const generalTip = GENERAL_PRACTICE_TIPS[item.aspect_id];
                      const snippetEvidence = aspect?.evidence.slice(0, 2) ?? [];

                      return (
                        <li
                          key={item.aspect_id}
                          className="animate-fade-up flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:gap-6"
                          style={{ animationDelay: `${index * 55}ms` }}
                        >
                          <span
                            aria-hidden="true"
                            className="font-display text-2xl leading-none font-extrabold tracking-tight tabular-nums text-rust sm:w-11 sm:shrink-0 sm:pt-0.5 sm:text-[1.75rem]"
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <div className="flex min-w-0 flex-1 flex-col gap-2">
                            <div className="flex items-baseline justify-between gap-4">
                              <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">
                                {aspectLabel}
                              </h3>
                              {aspectScore !== null && (
                                <span className="shrink-0 font-display text-lg font-extrabold tabular-nums text-navy">
                                  {aspectScore}
                                  <span className="ml-0.5 text-xs font-semibold text-muted">/100</span>
                                </span>
                              )}
                            </div>

                            {!generic ? (
                              <p className="max-w-3xl text-sm leading-relaxed text-ink sm:text-[0.9375rem]">
                                {item.advice}
                              </p>
                            ) : (
                              <div className="flex max-w-3xl flex-col gap-2">
                                {snippetEvidence.length > 0 && (
                                  <ul className="flex flex-col gap-1 border-l-2 border-rust/45 pl-3.5 text-sm leading-relaxed text-ink">
                                    {snippetEvidence.map((ev, evIdx) => (
                                      <li key={evIdx}>
                                        {ev.slide_no ? (
                                          <span className="font-semibold text-rust">Slide {ev.slide_no} · </span>
                                        ) : null}
                                        <span>{ev.text}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                {generalTip && (
                                  <p className="text-sm leading-relaxed text-muted">
                                    <span className="font-semibold text-ink">Panduan latihan umum:</span> {generalTip}
                                  </p>
                                )}
                              </div>
                            )}

                            {item.example_from_user && (
                              <blockquote className="max-w-3xl border-l-2 border-navy/40 pl-3.5 text-sm leading-relaxed text-ink">
                                <p className="text-xs font-semibold text-muted">Susunan ulang jawabanmu</p>
                                <p className="mt-0.5">“{item.example_from_user}”</p>
                              </blockquote>
                            )}

                            <div className="pt-0.5">
                              <button
                                type="button"
                                onClick={() => jumpToAspect(item.aspect_id)}
                                className="group/link inline-flex items-center gap-1.5 text-xs font-semibold text-navy underline-offset-4 transition-colors duration-150 hover:text-navy-deep hover:underline"
                              >
                                <span>Lihat rincian aspek</span>
                                <span
                                  aria-hidden="true"
                                  className="inline-block transition-transform duration-150 group-hover/link:translate-x-0.5 motion-reduce:transition-none"
                                >
                                  →
                                </span>
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              {/* Metrik presentasi horizontal & penanda momen */}
              <PresentationMetrics report={report} labels={labels} />
            </div>
          )}

          {tab === "aspek" && (
            <section aria-labelledby="aspek-heading" className="flex flex-col gap-6">
              <h2 id="aspek-heading" className="sr-only">
                Rincian aspek penilaian
              </h2>
              {GROUPS.map((group) => {
                const aspects = report.aspects.filter((aspect) => aspect.group === group.id);
                if (aspects.length === 0) return null;
                const groupMeta = groups.find((g) => g.id === group.id);
                return (
                  <div
                    key={group.id}
                    className="rounded-[24px] border border-warm-border/80 bg-white px-5 py-4 shadow-[0_4px_18px_rgba(30,36,51,0.04)] sm:px-6 sm:py-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border pb-3">
                      <h3 className="inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                        <CategoryIcon id={group.id} />
                        <span>{group.label}</span>
                      </h3>
                      <p className="flex items-baseline gap-3 text-sm">
                        <span className="text-muted">Bobot {percent(report.weights.groups[group.id])}</span>
                        {groupMeta && groupMeta.score !== null && (
                          <span className="font-display text-lg font-extrabold tabular-nums text-navy">
                            {Math.round(groupMeta.score)}
                          </span>
                        )}
                      </p>
                    </div>
                    <ul className="divide-y divide-warm-border pt-1">
                      {aspects.map((aspect) => (
                        <EditorialAspectRow key={aspect.aspect_id} aspect={aspect} />
                      ))}
                    </ul>
                  </div>
                );
              })}
            </section>
          )}

          {tab === "tanya_jawab" && (
            <section aria-labelledby="giliran-heading" className="flex flex-col gap-4">
              <h2 id="giliran-heading" className="sr-only">
                Tanya jawab per giliran
              </h2>
              {report.qa_turns.length === 0 ? (
                <div className="rounded-[20px] border border-warm-border/80 bg-white px-5 py-6 text-sm text-muted">
                  Belum ada giliran tanya jawab yang tercatat pada sesi ini.
                </div>
              ) : (
                <div className="rounded-[24px] border border-warm-border/80 bg-white px-5 py-1 shadow-[0_4px_18px_rgba(30,36,51,0.04)] sm:px-6">
                  <ol className="flex flex-col divide-y divide-warm-border">
                    {report.qa_turns.map((turn, index) => {
                      const relatedEvidence = evidenceForQuestion(report, turn.seq);
                      return (
                        <li key={turn.seq} className={turn.is_followup ? "pl-3 sm:pl-5" : ""}>
                          <EditorialAccordion
                            defaultOpen={index === 0}
                            className={turn.is_followup ? "border-l-2 border-rust/40 pl-3.5" : ""}
                            triggerClassName="py-4"
                            panelClassName="pb-5"
                            summary={
                              <div className="flex flex-col gap-1 pr-2">
                                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-xs">
                                  <span className="font-display font-extrabold tabular-nums text-navy">
                                    Pertanyaan {turn.seq}
                                  </span>
                                  {turn.is_followup && (
                                    <span className="font-semibold text-rust">· Pertanyaan lanjutan</span>
                                  )}
                                  {!turn.answer_text && <span className="text-muted">· Tidak ada ucapan terbaca</span>}
                                </div>
                                <p className="text-base font-semibold text-ink">{turn.question_text}</p>
                              </div>
                            }
                          >
                            <div className="flex flex-col gap-3.5 pt-1">
                              <div className="border-l-2 border-navy/25 pl-4">
                                <p className="text-xs font-semibold text-muted">Jawabanmu</p>
                                <p className="mt-1 text-base leading-relaxed text-ink">
                                  {turn.answer_text ?? "(tidak ada ucapan yang terbaca)"}
                                </p>
                              </div>

                              {relatedEvidence.length > 0 && (
                                <div className="flex flex-col gap-1.5 rounded-xl bg-cream px-4 py-3 text-sm">
                                  <p className="text-xs font-semibold text-muted">Catatan evaluasi terkait jawaban ini</p>
                                  <ul className="flex flex-col gap-1">
                                    {relatedEvidence.map((entry, idx) => (
                                      <li key={idx} className="text-ink">
                                        <span className="font-semibold text-navy">{entry.aspectLabel}:</span>{" "}
                                        <span>{entry.item.text}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </EditorialAccordion>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </section>
          )}

          {tab === "transkrip" && (
            <section aria-labelledby="transkrip-heading" className="flex flex-col gap-3.5">
              <h2 id="transkrip-heading" className="sr-only">
                Transkrip presentasi
              </h2>
              <div className="rounded-[24px] border border-warm-border/80 bg-white px-5 py-1 shadow-[0_4px_18px_rgba(30,36,51,0.04)] sm:px-6">
                <EditorialAccordion
                  defaultOpen
                  triggerClassName="py-4 font-display text-lg font-extrabold tracking-tight text-ink"
                  panelClassName="border-t border-warm-border/70 pb-6 pt-4"
                  summary={<span>Transkrip presentasi</span>}
                >
                  {report.transcript.presentation.trim() ? (
                    <p className="max-w-[68ch] text-base leading-[1.8] whitespace-pre-line text-ink">
                      {report.transcript.presentation}
                    </p>
                  ) : (
                    <p className="text-sm text-muted">Tidak ada transkrip presentasi yang tercatat.</p>
                  )}
                </EditorialAccordion>
              </div>
              <p className="text-xs leading-relaxed text-muted">
                Transkrip dihasilkan otomatis dari rekaman suara. Ketepatan ejaan istilah teknis atau angka dapat dipengaruhi kualitas audio.
              </p>
            </section>
          )}
        </div>
      </div>

      <footer className="border-t border-warm-border pt-4">
        <p className="text-xs leading-relaxed text-muted">{report.disclaimer}</p>
      </footer>
    </article>
  );
}
