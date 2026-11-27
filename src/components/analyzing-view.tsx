import Link from "next/link";

import type { AnalysisStepItem } from "@/components/analysis/analysis-step-indicator";
import type { AnalyzingViewProps } from "@/components/types";

type ExtendedAnalyzingViewProps = AnalyzingViewProps & {
  // ponytail: steps/durationMs/targetMs/wpm tidak ditampilkan di desain transisi baru; tetap diterima agar pemanggil lama tidak rusak.
  steps?: AnalysisStepItem[];
  durationMs?: number | null;
  targetMs?: number | null;
  wpm?: number | null;
  ready?: boolean;
  roleLabel?: string | null;
  questionCount?: number | null;
  recoveryHint?: string | null;
  onStartQa?: () => void;
};

const CARD =
  "animate-fade-up mx-auto flex w-full max-w-2xl flex-col items-center gap-6 rounded-[28px] bg-white px-6 py-10 text-center shadow-[0_8px_24px_rgba(30,36,51,0.06)] sm:px-12 sm:py-12";
const PRIMARY =
  "inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-navy px-6 text-lg font-semibold text-white transition hover:bg-navy-dark disabled:cursor-wait disabled:opacity-90";

/** Transisi dari presentasi ke tanya jawab: menyiapkan → siap, atau gagal. */
export function AnalyzingView({
  busy,
  error,
  onRetry,
  ready = false,
  roleLabel = null,
  questionCount = null,
  recoveryHint = null,
  onStartQa,
}: ExtendedAnalyzingViewProps) {
  if (error && !busy) {
    return (
      <section role="alert" aria-labelledby="transisi-heading" className={CARD}>
        <span aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-[#F7E0DE] text-[#B3261E]">
          <svg viewBox="0 0 24 24" className="size-9">
            <path d="M12 4 3 20h18L12 4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M12 10v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <h1 id="transisi-heading" className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Analisisnya kepotong.
        </h1>
        <p className="text-lg text-muted">{recoveryHint ?? "Rekamanmu aman. Coba lagi beberapa menit lagi."}</p>
        <button type="button" onClick={onRetry} className={PRIMARY}>
          Coba lagi
        </button>
        <Link href="/profil" className="min-h-11 px-2 py-2.5 text-base font-semibold text-navy hover:underline">
          Kembali ke profil
        </Link>
      </section>
    );
  }

  const meta = [questionCount ? `${questionCount} pertanyaan` : null, roleLabel].filter(Boolean).join(" · ");

  return (
    <section aria-labelledby="transisi-heading" className={CARD}>
      <span aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-[#E8ECF5] text-navy">
        <svg viewBox="0 0 24 24" className="size-9">
          <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h1 id="transisi-heading" className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Presentasi selesai.
      </h1>
      <p className="text-lg text-muted">Penguji udah siap bertanya. Jawab pakai suara, ya.</p>
      {meta && <span className="rounded-full bg-cream px-5 py-2 text-base font-semibold text-ink">{meta}</span>}

      <div role="status" aria-live="polite" className="w-full">
        {ready ? (
          <button type="button" onClick={onStartQa} className={PRIMARY}>
            Mulai tanya jawab
          </button>
        ) : (
          <button type="button" disabled aria-busy="true" className={PRIMARY}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 animate-spin motion-reduce:animate-none">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
              <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            Menyiapkan pertanyaan...
          </button>
        )}
      </div>

      <p className="text-sm text-muted">Rekaman presentasimu sedang dianalisis. Hasilnya ada di laporan.</p>
    </section>
  );
}
