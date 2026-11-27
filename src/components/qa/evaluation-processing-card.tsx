import {
  AnalysisStepIndicator,
  type AnalysisStepItem,
} from "@/components/analysis/analysis-step-indicator";

type EvaluationProcessingCardProps = {
  steps: AnalysisStepItem[];
  error?: string | null;
  busy?: boolean;
  onRetry?: () => void;
  onViewReport?: () => void;
};

export function EvaluationProcessingCard({
  steps,
  error = null,
  busy = true,
  onRetry,
  onViewReport,
}: EvaluationProcessingCardProps) {
  return (
    <section
      aria-labelledby="qa-complete-heading"
      className="animate-fade-up flex w-full max-w-xl flex-col gap-6 rounded-[28px] bg-white p-7 shadow-[0_8px_24px_rgba(30,36,51,0.08)] sm:p-10"
    >
      <h1
        id="qa-complete-heading"
        className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.25rem]"
      >
        Tanya jawab selesai.
      </h1>

      <div role="status" aria-live="polite">
        <AnalysisStepIndicator steps={steps} />
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-[20px] bg-[#F7E0DE] p-4 text-sm text-[#7a1a14]">
          <p>{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={busy}
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-navy px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-dark disabled:opacity-65"
            >
              Coba lagi
            </button>
          )}
        </div>
      )}

      {onViewReport && (
        <button
          type="button"
          onClick={onViewReport}
          disabled={busy || !!error}
          className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-navy px-7 text-base font-semibold text-white transition hover:bg-navy-dark disabled:opacity-60"
        >
          {busy ? "Menyiapkan laporan..." : "Lihat laporan"}
        </button>
      )}
    </section>
  );
}
