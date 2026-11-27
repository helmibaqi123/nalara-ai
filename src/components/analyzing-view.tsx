import type { AnalyzingViewProps } from "@/components/types";

const BUTTON = "min-h-12 rounded-full bg-navy px-6 py-3 font-semibold text-white transition hover:bg-navy-dark";

export function AnalyzingView({ busy, error, canRetry, onRetry, onRecordAgain }: AnalyzingViewProps) {
  return (
    <section aria-labelledby="analisis-heading" className="animate-fade-up mx-auto flex w-full max-w-2xl flex-col items-center gap-6 rounded-[28px] bg-white px-6 py-10 text-center shadow-sm sm:p-12">
      {busy && <span aria-hidden="true" className="size-12 animate-spin rounded-full border-4 border-warm-border border-t-navy motion-reduce:animate-none" />}
      <h1 id="analisis-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink">{busy ? "Menganalisis presentasimu" : "Analisis belum selesai."}</h1>
      <p role="status" className="text-lg text-muted">{busy ? "Menganalisis presentasimu. Bisa memakan waktu sekitar satu menit; jangan tutup halaman ini." : "Analisis belum selesai."}</p>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {!busy && (
        <div className="flex flex-wrap justify-center gap-3">
          {canRetry && <button type="button" onClick={onRetry} className={BUTTON}>Coba analisis lagi</button>}
          <button type="button" onClick={onRecordAgain} className="min-h-12 rounded-full border border-navy px-6 py-3 font-semibold text-navy">Rekam ulang</button>
        </div>
      )}
    </section>
  );
}
