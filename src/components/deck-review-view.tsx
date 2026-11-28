"use client";

import { useState } from "react";

import { Spinner } from "@/components/loading";
import type { DeckReviewViewProps, Relevance } from "@/components/types";

type Props = DeckReviewViewProps & {
  /** "Lomba · Juri lomba · Teknik · 7 menit" */
  meta?: string;
  /** Ambang dari rubrik (lib/modules readabilityThresholds); garis "ideal" disembunyikan bila tidak ada. */
  idealWords?: number;
  idealFontPt?: number;
};

const HEADLINE: Record<
  Relevance,
  { title: string; label: string; tone: string; ok: boolean }
> = {
  sesuai: {
    title: "Deck kamu siap diuji.",
    label: "Sesuai",
    tone: "bg-[#E3EFE3] text-[#2F6B3A]",
    ok: true,
  },
  sebagian: {
    title: "Deck kamu cukup sesuai.",
    label: "Sebagian sesuai",
    tone: "bg-[#F8ECD6] text-[#8A5A00]",
    ok: true,
  },
  tidak: {
    title: "Deck ini kurang sesuai dengan pilihanmu.",
    label: "Tidak sesuai",
    tone: "bg-[#F7E0DE] text-[#B3261E]",
    ok: false,
  },
};

const CARD = "rounded-[22px] p-5 sm:p-6";
const PRIMARY =
  "press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 text-[0.9375rem] font-semibold text-white shadow-[0_8px_20px_rgba(59,81,131,0.22)] transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "press inline-flex min-h-11 items-center justify-center rounded-full border border-warm-border bg-white px-5 text-sm font-semibold text-navy transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-60";

const Check = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 shrink-0 ${className}`}>
    <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowRight = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
    <path d="M7.5 5 12.5 10l-5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function structureStatus(item: DeckReviewViewProps["structureItems"][number]): string {
  if (item.id === "sections_ordered") return item.pass ? "runtut" : "perlu dirapikan";
  return item.pass ? `ada${item.slide_no ? ` (slide ${item.slide_no})` : ""}` : "tidak terbaca";
}

export function DeckReviewView({
  slides,
  relevance,
  relevanceReason,
  structureItems,
  busy,
  error,
  onReplaceDeck,
  onContinue,
  meta,
  idealWords,
  idealFontPt,
}: Props) {
  const [asTable, setAsTable] = useState(false);
  const head = relevance ? HEADLINE[relevance] : null;
  const dense = slides.filter((s) => s.flags.dense);
  const small = slides.filter((s) => s.flags.small_font);
  const maxWords = Math.max((idealWords ?? 40) * 1.5, ...slides.map((s) => s.word_count));
  const cols = { gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` };

  const summary =
    dense.length + small.length === 0
      ? "Kepadatan dan ukuran huruf semua slide sudah pas."
      : [dense.length && `${dense.length} slide terlalu padat`, small.length && `${small.length} slide hurufnya terlalu kecil`]
          .filter(Boolean)
          .join(", ") + ".";

  const actions =
    relevance === "tidak" ? (
      <>
        <button type="button" onClick={onReplaceDeck} disabled={busy} className={PRIMARY}>
          Ganti deck
        </button>
        <button type="button" onClick={onContinue} disabled={busy} aria-busy={busy} className={`${SECONDARY} gap-2`}>
          {busy && <Spinner size="sm" />}
          <span>{busy ? "Memproses..." : "Tetap lanjut"}</span>
        </button>
      </>
    ) : (
      <>
        <button type="button" onClick={onContinue} disabled={busy} aria-busy={busy} className={PRIMARY}>
          {busy && <Spinner size="sm" />}
          <span>{busy ? "Memproses..." : "Lanjut tes mikrofon"}</span>
          {!busy && <ArrowRight />}
        </button>
        <button type="button" onClick={onReplaceDeck} disabled={busy} className={SECONDARY}>
          Ganti deck
        </button>
      </>
    );

  return (
    <section className="flex flex-col gap-6">
      {/* Header terbagi dua: ringkasan status di kiri dan aksi berikutnya langsung terlihat di kanan */}
      <header className="flex flex-col gap-5 border-b border-warm-border/80 pb-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
          {meta && <p className="text-sm text-muted">{meta}</p>}
          <h1 className="font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-balance text-ink sm:text-[2.35rem]">
            {head?.title ?? "Hasil pemeriksaan deck"}
          </h1>
          {head ? (
            <div role="status" className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-bold ${head.tone}`}>
                {head.ok ? (
                  <Check className="size-4" />
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                )}
                Kesesuaian deck: {head.label}
              </span>
              {relevanceReason && <p className="text-sm leading-relaxed text-muted sm:text-[0.9375rem]">{relevanceReason}</p>}
            </div>
          ) : (
            <p role="status" className="text-sm text-muted sm:text-[0.9375rem]">
              Penilaian AI untuk deck belum tersedia. Kamu tetap bisa lanjut.
            </p>
          )}
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">{actions}</div>
      </header>

      {error && (
        <p role="alert" className="rounded-[18px] bg-[#F7E0DE] px-5 py-3 text-sm font-medium text-[#7a1a14]">
          {error}
        </p>
      )}

      {/* Bento 2 kolom seimbang: kepadatan slide (kiri) & susunan deck (kanan) */}
      <div className={`grid items-start gap-5 ${structureItems.length > 0 ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.95fr)]" : ""}`}>
        <section
          aria-labelledby="kepadatan-heading"
          className={`${CARD} flex flex-col gap-4 border border-warm-border/80 bg-white shadow-[0_8px_24px_-16px_rgba(25,38,64,0.12)]`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 id="kepadatan-heading" className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                Kepadatan slide
              </h2>
              <p className="mt-0.5 text-sm text-muted">{summary}</p>
            </div>
            <button
              type="button"
              onClick={() => setAsTable((v) => !v)}
              className="min-h-10 shrink-0 text-xs font-semibold text-navy underline underline-offset-4 hover:text-navy-dark sm:text-sm"
            >
              {asTable ? "Lihat sebagai grafik" : "Lihat sebagai tabel"}
            </button>
          </div>

          {asTable ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-left text-sm">
                <thead className="text-muted">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Slide</th>
                    <th className="py-2 pr-3 font-medium">Kata</th>
                    <th className="py-2 pr-3 font-medium">Huruf terkecil</th>
                    <th className="py-2 font-medium">Perhatian</th>
                  </tr>
                </thead>
                <tbody>
                  {slides.map((s) => (
                    <tr key={s.slide_no} className="border-t border-warm-border align-top">
                      <td className="py-2 pr-3">
                        <span className="font-semibold">{s.slide_no}</span>
                        {s.title && <span className="text-muted"> — {s.title}</span>}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">{s.word_count} kata</td>
                      <td className="py-2 pr-3 tabular-nums">{s.min_font_size_pt !== null ? `${s.min_font_size_pt} pt` : "–"}</td>
                      <td className="py-2 text-rust">
                        {[s.flags.dense && "Teks terlalu padat.", s.flags.small_font && "Ada huruf terlalu kecil."].filter(Boolean).join(" ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="-mx-2 overflow-x-auto px-2 pt-2">
              <div className={slides.length > 14 ? "min-w-[44rem]" : slides.length > 8 ? "min-w-[32rem]" : "min-w-[18rem]"}>
                <div className="grid gap-2" style={cols}>
                  {slides.map((s) => {
                    const flagged = s.flags.dense || s.flags.small_font;
                    return (
                      <span
                        key={s.slide_no}
                        className={`relative flex h-9 items-center justify-center rounded-lg border-[1.5px] text-sm font-semibold tabular-nums ${
                          flagged ? "border-rust text-rust" : "border-warm-border bg-cream text-navy"
                        }`}
                      >
                        {s.slide_no}
                        {flagged && (
                          <span
                            aria-label="bermasalah"
                            className="absolute -top-2 -right-2 grid size-4.5 place-items-center rounded-full bg-rust text-[0.65rem] leading-none font-bold text-white ring-2 ring-white"
                          >
                            !
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
                <div className="relative mt-5 h-32" aria-hidden="true">
                  {idealWords !== undefined && (
                    <>
                      <span
                        className="absolute inset-x-0 border-t border-dashed border-muted/55"
                        style={{ bottom: `${(idealWords / maxWords) * 100}%` }}
                      />
                      <span
                        className="absolute right-0 text-xs font-medium text-muted"
                        style={{ bottom: `calc(${(idealWords / maxWords) * 100}% + 4px)` }}
                      >
                        ideal ≤ {idealWords} kata
                      </span>
                    </>
                  )}
                  <div className="absolute inset-0 grid gap-2" style={cols}>
                    {slides.map((s, index) => (
                      <div key={s.slide_no} className="relative flex flex-col items-center justify-end">
                        {s.flags.small_font && s.min_font_size_pt !== null && (
                          <span className="mb-1 rounded-full bg-[#F6EAE4] px-2 py-0.5 text-[0.6875rem] font-bold whitespace-nowrap text-rust">
                            Huruf {s.min_font_size_pt}pt
                          </span>
                        )}
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            s.flags.dense || s.flags.small_font ? "text-rust" : "text-muted"
                          }`}
                        >
                          {s.word_count}
                        </span>
                        <span
                          className={`animate-grow-y w-7 max-w-full rounded-t-md ${
                            s.flags.dense || s.flags.small_font ? "bg-rust" : "bg-navy"
                          }`}
                          style={{ height: `${(s.word_count / maxWords) * 100}%`, minHeight: 5, animationDelay: `${index * 40}ms` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {(dense.length > 0 || small.length > 0) && (
            <ul className="flex flex-wrap gap-2 border-t border-warm-border/70 pt-3">
              {dense.map((s) => (
                <li key={`d${s.slide_no}`} className="flex items-center gap-1.5 rounded-full bg-[#F6EAE4] px-3 py-1 text-xs font-semibold text-rust">
                  <span aria-hidden="true" className="grid size-4 place-items-center rounded-full bg-rust text-[0.65rem] text-white">!</span>
                  Slide {s.slide_no} · Teks terlalu padat · {s.word_count} kata
                </li>
              ))}
              {small.map((s) => (
                <li key={`f${s.slide_no}`} className="flex items-center gap-1.5 rounded-full bg-[#F6EAE4] px-3 py-1 text-xs font-semibold text-rust">
                  <span aria-hidden="true" className="grid size-4 place-items-center rounded-full bg-rust text-[0.65rem] text-white">!</span>
                  Slide {s.slide_no} · Huruf {s.min_font_size_pt ?? "–"} pt
                  {idealFontPt !== undefined && `, idealnya ≥ ${idealFontPt} pt`}
                </li>
              ))}
            </ul>
          )}
        </section>

        {structureItems.length > 0 && (
          <section
            data-nav-theme="dark"
            aria-labelledby="susunan-heading"
            className={`${CARD} bg-navy text-white shadow-[0_14px_30px_-14px_rgba(25,38,64,0.34)]`}
          >
            <h2 id="susunan-heading" className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
              Susunan deck
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {structureItems.map((it) => (
                <li key={it.id} className="flex items-start gap-2.5 text-sm leading-relaxed sm:text-[0.9375rem]">
                  {it.pass ? (
                    <Check className="mt-0.5 text-butter" />
                  ) : (
                    <span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-butter text-xs font-bold text-ink">
                      ✕
                    </span>
                  )}
                  <span className="flex min-w-0 flex-col">
                    <span className={it.pass ? "font-semibold text-white" : "font-semibold text-butter"}>
                      {it.label}: {structureStatus(it)}
                    </span>
                    {!it.pass && it.note && <span className="text-xs text-white/80 sm:text-sm">{it.note}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Bilah aksi bawah pada layar kecil agar tombol lanjut selalu terjangkau */}
      <div className="sticky bottom-0 z-10 -mx-[var(--page-gutter)] flex flex-wrap items-center justify-end gap-2.5 border-t border-warm-border bg-cream/95 px-[var(--page-gutter)] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden">
        {actions}
      </div>
    </section>
  );
}
