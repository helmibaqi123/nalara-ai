import { IndeterminateBar } from "@/components/progress-bar";
import type { AnalyzingViewProps } from "@/components/types";

const CARD =
  "animate-fade-up mx-auto flex w-full max-w-2xl flex-col items-center gap-6 rounded-[24px] bg-white px-6 py-8 text-center shadow-[0_8px_24px_rgba(30,36,51,0.06)] sm:px-10 sm:py-10";
const PRIMARY =
  "press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-navy px-6 text-base font-semibold text-white transition hover:bg-navy-dark";
const SECONDARY =
  "press inline-flex min-h-12 w-full items-center justify-center rounded-full border-[1.5px] border-warm-border px-6 text-base font-semibold text-navy transition hover:bg-cream";

/** Transisi dari presentasi ke tanya jawab. Setelah berhasil, halaman langsung pindah ke tanya jawab. */
export function AnalyzingView({ busy, error, canRetry, onRetry, onRecordAgain }: AnalyzingViewProps) {
  if (busy) {
    return (
      <section aria-labelledby="transisi-heading" className={CARD}>
        <span aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-[#E8ECF5] text-navy">
          <svg viewBox="0 0 24 24" className="size-9 animate-spin motion-reduce:animate-none">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
            <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
        <h1 id="transisi-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Presentasi selesai.
        </h1>
        <p role="status" className="text-base text-muted">
          Menganalisis presentasimu. Bisa memakan waktu sekitar satu menit; jangan tutup halaman ini.
        </p>
        <IndeterminateBar className="max-w-sm" />
      </section>
    );
  }

  return (
    <section aria-labelledby="transisi-heading" className={CARD}>
      <span aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-[#F7E0DE] text-[#B3261E]">
        <svg viewBox="0 0 24 24" className="size-9">
          <path d="M12 4 3 20h18L12 4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 10v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <h1 id="transisi-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Analisis belum selesai.
      </h1>
      {error && (
        <p role="alert" className="text-base text-[#7a1a14]">
          {error}
        </p>
      )}
      <div className="flex w-full flex-col gap-3">
        {canRetry && (
          <button type="button" onClick={onRetry} className={PRIMARY}>
            Coba analisis lagi
          </button>
        )}
        <button type="button" onClick={onRecordAgain} className={canRetry ? SECONDARY : PRIMARY}>
          Rekam ulang
        </button>
      </div>
    </section>
  );
}
