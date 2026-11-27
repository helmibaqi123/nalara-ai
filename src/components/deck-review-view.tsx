"use client";

import { useState } from "react";

import type { DeckReviewViewProps, Relevance } from "@/components/types";

export type DeckTermFinding = { term: string; slideNo: number; advice: string };

type Props = DeckReviewViewProps & {
  /** "Lomba · Juri lomba · Teknik · 7 menit" */
  meta?: string;
  findings?: DeckTermFinding[];
  busy?: boolean;
  error?: string | null;
};

// ponytail: sama dengan rubrik-dan-bobot.json (word_count full 40, min_font_size_pt full 18); kirim lewat props kalau rubrik per role mulai beda.
const IDEAL_WORDS = 40;
const IDEAL_FONT_PT = 18;

const HEADLINE: Record<Relevance, { title: string; badge: string; tone: string; ok: boolean }> = {
  sesuai: { title: "Deck kamu siap diuji.", badge: "Sesuai", tone: "bg-[#E3EFE3] text-[#2F6B3A]", ok: true },
  sebagian: { title: "Deck kamu lumayan nyambung.", badge: "Sebagian", tone: "bg-[#F8ECD6] text-[#8A5A00]", ok: true },
  tidak: { title: "Hmm, deck ini kurang nyambung sama penguji pilihan.", badge: "Tidak sesuai", tone: "bg-[#F7E0DE] text-[#B3261E]", ok: false },
};

const CARD = "rounded-[28px] p-6 sm:p-10";
const PRIMARY =
  "inline-flex min-h-14 items-center justify-center rounded-full bg-navy px-8 text-lg font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";
const LINK = "min-h-11 px-2 text-lg font-semibold text-navy underline underline-offset-4 disabled:opacity-60";

const Check = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-6 shrink-0 ${className}`}>
    <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** "section:ada data/bukti" → "Ada data/bukti" */
const structureLabel = (id: string) => {
  const t = id.replace(/^section:/, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function DeckReviewView({
  slides,
  relevance,
  relevanceReason,
  structureItems,
  onReplaceDeck,
  onContinue,
  meta,
  findings = [],
  busy = false,
  error = null,
}: Props) {
  const [asTable, setAsTable] = useState(false);
  const head = relevance ? HEADLINE[relevance] : null;
  const dense = slides.filter((s) => s.flags.dense);
  const small = slides.filter((s) => s.flags.small_font);
  const maxWords = Math.max(IDEAL_WORDS * 1.5, ...slides.map((s) => s.word_count));
  const cols = { gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` };

  const summary =
    dense.length + small.length === 0
      ? "Kepadatan dan ukuran huruf semua slide sudah pas."
      : [dense.length && `${dense.length} slide terlalu padat`, small.length && `${small.length} slide hurufnya kekecilan`]
          .filter(Boolean)
          .join(", ") + ".";

  const actions = (
    <div className="flex flex-wrap items-center gap-6">
      {head?.ok === false ? (
        <>
          <button type="button" onClick={onReplaceDeck} disabled={busy} className={PRIMARY}>
            Ganti deck
          </button>
          <button type="button" onClick={onContinue} disabled={busy} className={LINK}>
            {busy ? "Memproses..." : "Tetap lanjut"}
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={onContinue} disabled={busy} className={PRIMARY}>
            {busy ? "Memproses..." : "Lanjut ke cek suara"}
          </button>
          <button type="button" onClick={onReplaceDeck} disabled={busy} className={LINK}>
            Ganti deck
          </button>
        </>
      )}
    </div>
  );

  return (
    <section className="flex flex-col gap-8">
      <header className="flex max-w-4xl flex-col items-start gap-4">
        {meta && <p className="text-sm text-muted">{meta}</p>}
        <h1 className="font-display text-4xl leading-[1.1] font-extrabold tracking-tight text-ink sm:text-6xl">
          {head?.title ?? "Deck kamu sudah dibaca."}
        </h1>
        {head && (
          <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-base font-bold ${head.tone}`}>
            {head.ok ? (
              <Check className="size-5" />
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            )}
            {head.badge}
          </span>
        )}
        {relevanceReason && <p className="max-w-3xl text-lg text-muted">{relevanceReason}</p>}
      </header>

      {error && (
        <p role="alert" className="rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
          {error}
        </p>
      )}

      {/* Deck yang tidak sesuai: cukup tawarkan ganti atau tetap lanjut. */}
      {head?.ok === false ? (
        actions
      ) : (
        <>
          <section aria-labelledby="kepadatan-heading" className={`${CARD} flex flex-col gap-5 bg-white`}>
            <h2 id="kepadatan-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink">
              Kepadatan slide
            </h2>
            <p className="text-base text-muted">{summary}</p>

            {asTable ? (
              <table className="w-full text-left text-sm">
                <thead className="text-muted">
                  <tr>
                    <th className="py-2 font-medium">Slide</th>
                    <th className="py-2 font-medium">Kata</th>
                    <th className="py-2 font-medium">Huruf terkecil</th>
                    <th className="py-2 font-medium">Catatan</th>
                  </tr>
                </thead>
                <tbody>
                  {slides.map((s) => (
                    <tr key={s.slide_no} className="border-t border-warm-border">
                      <td className="py-2 font-semibold">{s.slide_no}</td>
                      <td className="py-2">{s.word_count}</td>
                      <td className="py-2">{s.min_font_size_pt ?? "–"} pt</td>
                      <td className="py-2 text-rust">
                        {[s.flags.dense && "Terlalu padat", s.flags.small_font && "Huruf kecil"].filter(Boolean).join(" · ") || ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              // ponytail: overflow-x-auto ikut memotong ke atas; padding + margin negatif memberi ruang untuk tanda "!" di sudut kotak
              <div className="-mx-3 overflow-x-auto px-3 pt-3">
                <div className="min-w-[36rem]">
                  {/* Kotak nomor slide */}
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

                  {/* Grafik jumlah kata */}
                  <div className="relative mt-6 h-44">
                    <span className="absolute inset-x-0 border-t-2 border-dashed border-muted/50" style={{ bottom: `${(IDEAL_WORDS / maxWords) * 100}%` }} />
                    <span className="absolute right-0 text-sm font-medium text-muted" style={{ bottom: `calc(${(IDEAL_WORDS / maxWords) * 100}% + 6px)` }}>
                      ideal ≤ {IDEAL_WORDS} kata
                    </span>
                    <div className="absolute inset-0 grid gap-3" style={cols}>
                      {slides.map((s) => (
                        <div key={s.slide_no} className="relative flex flex-col items-center justify-end">
                          {s.flags.small_font && (
                            <span className="mb-1 rounded-full bg-[#F6EAE4] px-2 py-0.5 text-xs font-bold whitespace-nowrap text-rust">
                              Huruf {s.min_font_size_pt}pt
                            </span>
                          )}
                          <span className={`text-sm font-bold ${s.flags.dense || s.flags.small_font ? "text-rust" : "text-muted"}`}>{s.word_count}</span>
                          <span
                            className={`w-8 rounded-t-md ${s.flags.dense || s.flags.small_font ? "bg-rust" : "bg-navy"}`}
                            style={{ height: `${(s.word_count / maxWords) * 100}%`, minHeight: 6 }}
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
                    Slide {s.slide_no} · Terlalu padat · {s.word_count} kata
                  </li>
                ))}
                {small.map((s) => (
                  <li key={`f${s.slide_no}`} className="flex items-center gap-2 rounded-full bg-[#F6EAE4] px-4 py-2 text-sm font-semibold text-rust">
                    <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-rust text-xs text-white">!</span>
                    Slide {s.slide_no} · Huruf {s.min_font_size_pt}pt, idealnya ≥ {IDEAL_FONT_PT}pt
                  </li>
                ))}
              </ul>
            )}

            <button type="button" onClick={() => setAsTable((v) => !v)} className="self-start text-sm font-semibold text-navy underline underline-offset-4">
              {asTable ? "Lihat sebagai grafik" : "Lihat sebagai tabel"}
            </button>
          </section>

          <div className="grid items-start gap-6 md:grid-cols-2">
            {structureItems.length > 0 && (
              <section aria-labelledby="alur-heading" className={`${CARD} bg-navy text-white`}>
                <h2 id="alur-heading" className="font-display text-3xl font-extrabold tracking-tight">
                  Alur
                </h2>
                <ul className="mt-5 flex flex-col gap-4">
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
                          {structureLabel(it.id)}
                          {!it.pass && <span className="sr-only"> (belum)</span>}
                        </span>
                        {!it.pass && <span className="text-base text-white/85">{it.note}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {findings.length > 0 && (
              <section aria-labelledby="istilah-heading" className={`${CARD} bg-butter`}>
                <h2 id="istilah-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink">
                  Istilah yang perlu dicek
                </h2>
                <ul className="mt-5 flex flex-col gap-5">
                  {findings.map((f) => (
                    <li key={`${f.term}-${f.slideNo}`}>
                      <p className="text-lg font-bold text-ink">
                        {f.term} · slide {f.slideNo}
                      </p>
                      <p className="text-lg text-ink">{f.advice}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {actions}
        </>
      )}
    </section>
  );
}
