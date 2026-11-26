import { AIProcessingWave } from "@/components/analysis/ai-processing-wave";
import {
  AnalysisStepIndicator,
  type AnalysisStepItem,
} from "@/components/analysis/analysis-step-indicator";

type EvaluationProcessingCardProps = {
  steps: AnalysisStepItem[];
  error?: string | null;
  busy?: boolean;
  onRetry?: () => void;
};

export function EvaluationProcessingCard({
  steps,
  error = null,
  busy = true,
  onRetry,
}: EvaluationProcessingCardProps) {
  return (
    <section
      aria-labelledby="qa-complete-heading"
      className="animate-fade-up flex w-full max-w-md flex-col gap-5 rounded-[1.5rem] border border-warm-border bg-white p-7 shadow-[0_12px_36px_rgba(32,37,52,0.06)] sm:p-9"
    >
      <h1
        id="qa-complete-heading"
        className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]"
      >
        Tanya jawab selesai.
      </h1>

      <AIProcessingWave active={busy && !error} />

      <div role="status" aria-live="polite">
        <AnalysisStepIndicator steps={steps} />
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <p>{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={busy}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-dark disabled:opacity-65"
            >
              Coba lagi
            </button>
          )}
        </div>
      )}
    </section>
  );
}
