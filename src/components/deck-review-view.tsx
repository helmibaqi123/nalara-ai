"use client";

import { useState } from "react";

import type { DeckReviewViewProps, Relevance } from "@/components/types";

type Props = DeckReviewViewProps & {
  /** "Lomba · Juri lomba · Teknik · 7 menit" */
  meta?: string;
  /** Ambang dari rubrik (lib/modules readabilityThresholds); garis "ideal" disembunyikan bila tidak ada. */
  idealWords?: number;
  idealFontPt?: number;
};

// Judul mengikuti desain frontend; label kesesuaian tetap teks main.
const HEADLINE: Record<Relevance, { title: string; label: string; tone: string; ok: boolean }> = {
  sesuai: { title: "Deck kamu siap diuji.", label: "Sesuai", tone: "bg-[#E3EFE3] text-[#2F6B3A]", ok: true },
  sebagian: { title: "Deck kamu cukup sesuai.", label: "Sebagian sesuai", tone: "bg-[#F8ECD6] text-[#8A5A00]", ok: true },
  tidak: { title: "Deck ini kurang sesuai dengan pilihanmu.", label: "Tidak sesuai", tone: "bg-[#F7E0DE] text-[#B3261E]", ok: false },
};

const CARD = "rounded-[28px] p-6 sm:p-10";
const PRIMARY =
  "press inline-flex min-h-14 items-center justify-center rounded-full bg-navy px-8 text-lg max-sm:min-h-12 max-sm:flex-1 max-sm:px-5 max-sm:text-base font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";
const LINK = "press min-h-11 shrink-0 px-2 text-lg max-sm:text-base font-semibold text-navy underline underline-offset-4 disabled:opacity-60";

const Check = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-6 shrink-0 ${className}`}>
    <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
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

  return (
    <section className="flex flex-col gap-8">
      <header className="flex max-w-4xl flex-col items-start gap-4">
        {meta && <p className="text-sm text-muted">{meta}</p>}
        <h1 className="font-display text-4xl leading-[1.1] font-extrabold tracking-tight text-balance text-ink sm:text-6xl">
          {head?.title ?? "Hasil pemeriksaan deck"}
        </h1>
        {head ? (
          <div role="status" className="flex flex-col items-start gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-base font-bold ${head.tone}`}>
              {head.ok ? (
                <Check className="size-5" />
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              )}
              Kesesuaian deck: {head.label}
            </span>
            {relevanceReason && <p className="max-w-3xl text-lg text-muted">{relevanceReason}</p>}
          </div>
        ) : (
          <p role="status" className="text-lg text-muted">
            Penilaian AI untuk deck belum tersedia. Kamu tetap bisa lanjut.
          </p>
        )}
      </header>

      <section aria-labelledby="kepadatan-heading" className={`${CARD} flex flex-col gap-5 bg-white`}>
        <h2 id="kepadatan-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink">
          Kepadatan slide
        </h2>
        <p className="text-base text-muted">{summary}</p>

        {asTable ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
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
                    <td className="py-2 pr-3">{s.word_count} kata</td>
                    <td className="py-2 pr-3">{s.min_font_size_pt !== null ? `${s.min_font_size_pt} pt` : "–"}</td>
                    <td className="py-2 text-rust">
                      {[s.flags.dense && "Teks terlalu padat.", s.flags.small_font && "Ada huruf terlalu kecil."].filter(Boolean).join(" ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
        <div className="-mx-3 overflow-x-auto px-3 pt-3">
          <div className="min-w-[36rem]">
            <div className="grid gap-3" style={cols}>
              {slides.map((s) => {
                const flagged = s.flags.dense || s.flags.small_font;
                return (
                  <span
                    key={s.slide_no}
                    className={`relative flex h-14 items-center justify-center rounded-xl border-[1.5px] text-lg font-semibold ${
                      flagged ? "border-rust text-rust" : "border-warm-border bg-cream text-navy"
                    }`}
                  >
                    {s.slide_no}
                    {flagged && (
                      <span
                        aria-label="bermasalah"
                        className="absolute -top-2.5 -right-2.5 grid size-5 place-items-center rounded-full bg-rust text-[0.7rem] leading-none font-bold text-white ring-2 ring-white"
                      >
                        !
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
            <div className="relative mt-6 h-44" aria-hidden="true">
              {idealWords !== undefined && (
                <>
                  <span className="absolute inset-x-0 border-t-2 border-dashed border-muted/50" style={{ bottom: `${(idealWords / maxWords) * 100}%` }} />
                  <span className="absolute right-0 text-sm font-medium text-muted" style={{ bottom: `calc(${(idealWords / maxWords) * 100}% + 6px)` }}>
                    ideal ≤ {idealWords} kata
                  </span>
                </>
              )}
              <div className="absolute inset-0 grid gap-3" style={cols}>
                {slides.map((s, index) => (
                  <div key={s.slide_no} className="relative flex flex-col items-center justify-end">
                    {s.flags.small_font && s.min_font_size_pt !== null && (
                      <span className="mb-1 rounded-full bg-[#F6EAE4] px-2 py-0.5 text-xs font-bold whitespace-nowrap text-rust">
                        Huruf {s.min_font_size_pt}pt
                      </span>
                    )}
                    <span className={`text-sm font-bold ${s.flags.dense || s.flags.small_font ? "text-rust" : "text-muted"}`}>{s.word_count}</span>
                    <span
                      className={`animate-grow-y w-8 max-w-full rounded-t-md ${s.flags.dense || s.flags.small_font ? "bg-rust" : "bg-navy"}`}
                      style={{ height: `${(s.word_count / maxWords) * 100}%`, minHeight: 6, animationDelay: `${index * 40}ms` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}

        {(dense.length > 0 || small.length > 0) && (
          <ul className="flex flex-wrap gap-3">
            {dense.map((s) => (
              <li key={`d${s.slide_no}`} className="flex items-center gap-2 rounded-full bg-[#F6EAE4] px-4 py-2 text-sm font-semibold text-rust">
                <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-rust text-xs text-white">!</span>
                Slide {s.slide_no} · Teks terlalu padat · {s.word_count} kata
              </li>
            ))}
            {small.map((s) => (
              <li key={`f${s.slide_no}`} className="flex items-center gap-2 rounded-full bg-[#F6EAE4] px-4 py-2 text-sm font-semibold text-rust">
                <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-rust text-xs text-white">!</span>
                Slide {s.slide_no} · Huruf {s.min_font_size_pt ?? "–"} pt
                {idealFontPt !== undefined && `, idealnya ≥ ${idealFontPt} pt`}
              </li>
            ))}
          </ul>
        )}

        <button type="button" onClick={() => setAsTable((v) => !v)} className="min-h-11 self-start text-sm font-semibold text-navy underline underline-offset-4">
          {asTable ? "Lihat sebagai grafik" : "Lihat sebagai tabel"}
        </button>
      </section>

      {structureItems.length > 0 && (
        <section data-nav-theme="dark" aria-labelledby="susunan-heading" className={`${CARD} bg-navy text-white`}>
          <h2 id="susunan-heading" className="font-display text-3xl font-extrabold tracking-tight">
            Susunan deck
          </h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {structureItems.map((it) => (
              <li key={it.id} className="flex items-start gap-3 text-lg">
                {it.pass ? (
                  <Check />
                ) : (
                  <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-butter text-sm font-bold text-ink">
                    ✕
                  </span>
                )}
                <span className="flex flex-col">
                  <span className={it.pass ? "font-semibold" : "font-semibold text-butter"}>
                    {it.label}: {structureStatus(it)}
                  </span>
                  {!it.pass && it.note && <span className="text-base text-white/85">{it.note}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {error && (
        <p role="alert" className="rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
          {error}
        </p>
      )}

      {/* Deck tidak sesuai: ganti deck jadi aksi utama, tetap lanjut sebagai tautan (desain frontend).
          Di HP bilah aksi menempel di bawah layar. */}
      <div className="sticky bottom-0 z-10 -mx-[var(--page-gutter)] flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-warm-border bg-cream/95 px-[var(--page-gutter)] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm max-sm:flex-nowrap sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        {relevance === "tidak" ? (
          <>
            <button type="button" onClick={onReplaceDeck} disabled={busy} className={PRIMARY}>
              Ganti deck
            </button>
            <button type="button" onClick={onContinue} disabled={busy} className={LINK}>
              Tetap lanjut
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={onContinue} disabled={busy} className={PRIMARY}>
              Lanjut tes mikrofon
            </button>
            <button type="button" onClick={onReplaceDeck} disabled={busy} className={LINK}>
              Ganti deck
            </button>
          </>
        )}
      </div>
    </section>
  );
}
