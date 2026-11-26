import { AIProcessingWave } from "@/components/analysis/ai-processing-wave";
import { AnalysisErrorState } from "@/components/analysis/analysis-error-state";
import { AnalysisReadyState } from "@/components/analysis/analysis-ready-state";
import {
  AnalysisStepIndicator,
  type AnalysisStepItem,
} from "@/components/analysis/analysis-step-indicator";
import { PresentationMetricsCard } from "@/components/analysis/presentation-metrics-card";
import type { AnalyzingViewProps } from "@/components/types";

type ExtendedAnalyzingViewProps = AnalyzingViewProps & {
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

const DEFAULT_STEPS: AnalysisStepItem[] = [
  { id: "upload", label: "Mengunggah rekaman", status: "completed" },
  {
    id: "analyze",
    label: "Mengubah suara menjadi teks, menghitung metrik, dan menyiapkan pertanyaan penguji...",
    status: "processing",
  },
];

export function AnalyzingView({
  busy,
  error,
  onRetry,
  steps = DEFAULT_STEPS,
  durationMs = null,
  targetMs = null,
  wpm = null,
  ready = false,
  roleLabel = null,
  questionCount = null,
  recoveryHint = null,
  onStartQa,
}: ExtendedAnalyzingViewProps) {
  if (error) {
    return (
      <AnalysisErrorState
        message={error}
        recoveryHint={recoveryHint}
        busy={busy}
        onRetry={onRetry}
      />
    );
  }

  return (
    <section
      aria-labelledby="analysis-heading"
      className="animate-fade-up flex w-full max-w-lg flex-col items-center gap-6 rounded-[1.5rem] border border-warm-border bg-white p-7 text-center shadow-[0_12px_36px_rgba(32,37,52,0.06)] sm:p-10"
    >
      <header className="flex flex-col gap-1.5">
        <h1
          id="analysis-heading"
          className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.85rem]"
        >
          {ready ? "Penguji siap bertanya." : "Penguji lagi baca presentasimu..."}
        </h1>
        <p className="text-sm text-muted">
          {ready
            ? "Presentasimu sudah dianalisis. Saatnya menjawab pertanyaan dari pengujimu."
            : "Menyiapkan pertanyaan berdasarkan materi dan presentasimu."}
        </p>
      </header>

      <AIProcessingWave active={!ready && busy} />

      <div role="status" aria-live="polite" className="w-full">
        <AnalysisStepIndicator steps={steps} />
      </div>

      <PresentationMetricsCard
        durationMs={durationMs}
        targetMs={targetMs}
        wpm={wpm}
        loading={busy && !ready}
      />

      {ready && onStartQa ? (
        <AnalysisReadyState
          roleLabel={roleLabel}
          questionCount={questionCount}
          onStartQa={onStartQa}
        />
      ) : (
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-full bg-disabled px-6 py-3 text-sm font-semibold text-white"
        >
          Mulai tanya jawab
        </button>
      )}
    </section>
  );
}
