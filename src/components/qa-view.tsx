"use client";

import type { AnalysisStepItem } from "@/components/analysis/analysis-step-indicator";
import { EvaluationProcessingCard } from "@/components/qa/evaluation-processing-card";
import { ExaminerHeader } from "@/components/qa/examiner-header";
import { VoiceWaveform } from "@/components/qa/voice-waveform";
import type { QaViewProps } from "@/components/types";

type ExtendedQaViewProps = QaViewProps & {
  roleLabel?: string;
  slideNos?: number[];
  micLevel?: number;
  bands?: number[];
  speechSupported?: boolean;
  completed?: boolean;
  evaluationSteps?: AnalysisStepItem[];
  evaluationBusy?: boolean;
  onRetry?: () => void;
};

function formatMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const DEFAULT_EVAL_STEPS: AnalysisStepItem[] = [
  { id: "grade", label: "Menilai jawaban", status: "completed" },
  { id: "score", label: "Menghitung skor", status: "processing" },
  { id: "advice", label: "Menyiapkan saran perbaikan", status: "pending" },
];

export function QaView({
  answeredCount,
  targetCount,
  questionText,
  isFollowup,
  phase,
  elapsedMs,
  error,
  onReplay,
  onStartAnswer,
  onStopAnswer,
  onEnd,
  roleLabel = "Penguji AI",
  slideNos = [],
  micLevel = 0,
  bands,
  speechSupported = true,
  completed = false,
  evaluationSteps = DEFAULT_EVAL_STEPS,
  evaluationBusy = true,
  onRetry,
}: ExtendedQaViewProps) {
  if (completed) {
    return (
      <div className="flex w-full flex-col gap-10">
        <ExaminerHeader
          roleLabel={roleLabel}
          currentNumber={answeredCount}
          targetCount={targetCount}
          answeredCount={answeredCount}
        />
        <div className="flex flex-1 items-center justify-center py-8">
          <EvaluationProcessingCard
            steps={evaluationSteps}
            error={error}
            busy={evaluationBusy}
            onRetry={onRetry}
          />
        </div>
      </div>
    );
  }

  const isThinking = phase === "thinking";
  const isRecording = phase === "recording";

  return (
    <div className="flex w-full flex-col gap-10">
      <ExaminerHeader
        roleLabel={roleLabel}
        currentNumber={answeredCount + 1}
        targetCount={targetCount}
        answeredCount={answeredCount}
      />

      <section
        aria-label="Sesi tanya jawab"
        className="animate-fade-up mx-auto flex w-full max-w-2xl flex-col items-center gap-6 py-4 text-center sm:py-8"
      >
        {isFollowup && (
          <span className="inline-flex items-center rounded-full bg-rust px-4 py-1 text-xs font-semibold text-white">
            Pertanyaan lanjutan
          </span>
        )}

        <h1
          className={`font-display text-2xl leading-[1.2] font-extrabold tracking-tight text-balance sm:text-4xl ${
            isThinking ? "text-ink/35" : "text-ink"
          }`}
        >
          {questionText}
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {slideNos.length > 0 && (
            <span
              className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold ${
                isThinking ? "bg-rust-soft/60 text-rust/55" : "bg-rust-soft text-rust"
              }`}
            >
              Merujuk slide {slideNos.join(", ")}
            </span>
          )}

          {speechSupported ? (
            <button
              type="button"
              onClick={onReplay}
              disabled={isRecording || isThinking}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-navy transition hover:bg-warm-border/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5">
                <path
                  d="M4.5 9.5a5.5 5.5 0 1 1 1.6 3.9M4.5 5.5v4h4"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Ulangi suara</span>
            </button>
          ) : (
            <span className="text-xs text-muted">Audio pertanyaan tidak didukung browser ini</span>
          )}
        </div>

        {/* Interaksi suara utama */}
        <div className="flex flex-col items-center gap-3 pt-2">
          {isThinking ? (
            <VoiceWaveform phase="thinking" />
          ) : isRecording ? (
            <>
              <button
                type="button"
                onClick={onStopAnswer}
                aria-label="Selesai jawab"
                className="flex size-16 cursor-pointer items-center justify-center rounded-full bg-[#b92b1e] text-white shadow-[0_10px_26px_rgba(185,43,30,0.3)] transition duration-150 hover:bg-[#9c2218] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b92b1e]"
              >
                <span aria-hidden="true" className="size-4 rounded-[3px] bg-white" />
              </button>
              <span className="text-sm font-semibold text-ink">Selesai jawab</span>
              <span className="font-display text-base font-extrabold tabular-nums text-[#b92b1e]">
                {formatMmSs(elapsedMs)}
              </span>
              <VoiceWaveform phase="recording" micLevel={micLevel} bands={bands} />
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onStartAnswer}
                aria-label="Mulai jawab"
                className="flex size-16 cursor-pointer items-center justify-center rounded-full bg-navy text-white shadow-[0_10px_26px_rgba(59,81,131,0.28)] transition duration-150 hover:bg-navy-dark active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-7">
                  <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.9" />
                  <path
                    d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <span className="text-sm font-semibold text-ink">Mulai jawab</span>
              {phase === "speaking" && <VoiceWaveform phase="speaking" />}
            </>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex w-full max-w-md flex-col items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            <p>{error}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full bg-navy px-4 py-1.5 text-xs font-semibold text-white"
              >
                Coba lagi
              </button>
            )}
          </div>
        )}

        {answeredCount >= 1 && !isRecording && !isThinking && (
          <button
            type="button"
            onClick={onEnd}
            className="mt-2 inline-flex min-h-10 cursor-pointer items-center rounded-full px-4 py-1.5 text-xs font-semibold text-muted underline-offset-4 transition hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Akhiri tanya jawab lebih awal
          </button>
        )}
      </section>
    </div>
  );
}
