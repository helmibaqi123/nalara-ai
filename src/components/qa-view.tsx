"use client";

import type { AnalysisStepItem } from "@/components/analysis/analysis-step-indicator";
import { EvaluationProcessingCard } from "@/components/qa/evaluation-processing-card";
import { ExaminerHeader } from "@/components/qa/examiner-header";
import { ExaminerOrb, type OrbMood } from "@/components/qa/examiner-orb";
import { ANSWER_WARNING_MS } from "@/lib/limits";
import type { QaViewProps } from "@/components/types";

export type MicIssue = "quiet" | "no-mic";

type ExtendedQaViewProps = QaViewProps & {
  roleLabel?: string;
  slideNos?: number[];
  micLevel?: number;
  /** Masalah mic pada jawaban terakhir; menampilkan banner + tombol "Jawab ulang". */
  micIssue?: MicIssue | null;
  speechSupported?: boolean;
  completed?: boolean;
  evaluationSteps?: AnalysisStepItem[];
  evaluationBusy?: boolean;
  onRetry?: () => void;
  onViewReport?: () => void;
};

function formatMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(totalSec / 60)).padStart(2, "0")}:${String(totalSec % 60).padStart(2, "0")}`;
}

const DEFAULT_EVAL_STEPS: AnalysisStepItem[] = [
  { id: "grade", label: "Menilai jawaban", status: "completed" },
  { id: "score", label: "Menghitung skor", status: "processing" },
  { id: "advice", label: "Menulis saran", status: "pending" },
];

const MIC_ISSUE_TEXT: Record<MicIssue, { label: string; banner: string; pill: string }> = {
  quiet: {
    label: "Suaramu kecil banget",
    banner: "Suaramu nggak kedengeran. Cek mikrofon, lalu jawab lagi.",
    pill: "bg-[#F8ECD6] text-[#8A5A00]",
  },
  "no-mic": {
    label: "Mic nggak terdeteksi",
    banner: "Mikrofon nggak terdeteksi. Sambungkan lagi, lalu jawab lagi.",
    pill: "bg-[#F7E0DE] text-[#B3261E]",
  },
};

const MicIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-7">
    <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export function QaView({
  answeredCount,
  targetCount,
  questionText,
  isFollowup,
  phase,
  elapsedMs,
  maxMs,
  canResend,
  onResend,
  error,
  onReplay,
  onStartAnswer,
  onStopAnswer,
  onEnd,
  roleLabel = "Penguji AI",
  slideNos = [],
  micLevel = 0,
  micIssue = null,
  speechSupported = true,
  completed = false,
  evaluationSteps = DEFAULT_EVAL_STEPS,
  evaluationBusy = true,
  onRetry,
  onViewReport,
}: ExtendedQaViewProps) {
  const header = (
    <ExaminerHeader
      roleLabel={roleLabel}
      currentNumber={completed ? answeredCount : answeredCount + 1}
      targetCount={targetCount}
      answeredCount={answeredCount}
    />
  );

  if (completed) {
    return (
      <div className="flex w-full flex-col gap-6">
        {header}
        <div className="flex flex-col items-center gap-2">
          <ExaminerOrb mood="done" />
          <p className="text-sm font-semibold text-ink">Selesai</p>
        </div>
        <div className="flex justify-center pb-8">
          <EvaluationProcessingCard
            steps={evaluationSteps}
            error={error}
            busy={evaluationBusy}
            onRetry={onRetry}
            onViewReport={onViewReport}
          />
        </div>
      </div>
    );
  }

  const isThinking = phase === "thinking";
  const isRecording = phase === "recording";
  const isSpeaking = phase === "speaking";
  const micBusy = isThinking;

  const mood: OrbMood = isRecording
    ? "listening"
    : isThinking
      ? "thinking"
      : isSpeaking
        ? "speaking"
        : micIssue === "no-mic"
          ? "off"
          : micIssue === "quiet"
            ? "quiet"
            : "ready";

  const status = isRecording
    ? "Mendengarkan..."
    : isThinking
      ? "Penguji lagi mikir..."
      : isSpeaking
        ? "Penguji lagi nanya..."
        : micIssue
          ? MIC_ISSUE_TEXT[micIssue].label
          : "Giliranmu jawab";

  const banner = micIssue ? MIC_ISSUE_TEXT[micIssue].banner : null;

  return (
    <div className="flex w-full flex-col gap-6">
      {header}

      <section
        aria-label="Sesi tanya jawab"
        className="mx-auto flex w-full max-w-3xl flex-col items-center text-center"
      >
        <ExaminerOrb mood={mood} micLevel={micLevel} />
        <p
          role="status"
          aria-live="polite"
          className={`mt-6 text-sm font-semibold ${
            micIssue && !isRecording && !micBusy
              ? `rounded-full px-3.5 py-1 ${MIC_ISSUE_TEXT[micIssue].pill}`
              : "text-ink"
          }`}
        >
          {status}
        </p>

        <div className="mt-10 flex w-full flex-col items-center gap-5 sm:mt-14">
          {banner && !isRecording && (
            <div
              role="alert"
              className={`flex w-full items-center gap-3 rounded-[20px] px-5 py-3.5 text-left text-[15px] font-medium text-ink ${
                micIssue === "no-mic" ? "bg-[#F7E0DE]" : "bg-[#F8ECD6]"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className={`size-5 shrink-0 ${micIssue === "no-mic" ? "text-[#B3261E]" : "text-[#8A5A00]"}`}
              >
                <path d="M12 4 3 20h18L12 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
              <span>{banner}</span>
            </div>
          )}

          {isFollowup && (
            <span className="inline-flex items-center rounded-full bg-rust px-4 py-1 text-sm font-semibold text-white">
              Pertanyaan lanjutan
            </span>
          )}

          <h1
            className={`font-display text-2xl leading-[1.2] font-extrabold tracking-tight text-pretty transition-colors sm:text-[2.5rem] ${
              isThinking ? "text-ink/40" : "text-ink"
            }`}
          >
            {questionText}
          </h1>

          <div className={`flex flex-wrap items-center justify-center gap-3 transition-opacity ${isThinking ? "opacity-45" : ""}`}>
            {slideNos.length > 0 && (
              <span className="inline-flex items-center rounded-full bg-rust-soft px-4 py-1.5 text-sm font-semibold text-rust">
                Merujuk slide {slideNos.join(", ")}
              </span>
            )}

            {speechSupported ? (
              <button
                type="button"
                onClick={onReplay}
                disabled={isRecording || isThinking}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-navy transition hover:bg-warm-border/40 disabled:cursor-not-allowed"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
                  <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <span>Ulangi suara</span>
              </button>
            ) : (
              <span className="text-xs text-muted">Audio pertanyaan tidak didukung browser ini</span>
            )}
          </div>

          <div className="mt-4 flex flex-col items-center gap-2">
            {isRecording ? (
              <>
                <span className="inline-flex items-center gap-2 font-display text-lg font-extrabold tabular-nums text-[#B3261E]">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-[#B3261E]" />
                  {formatMmSs(Math.min(elapsedMs, maxMs))} dari {formatMmSs(maxMs)}
                </span>
                <button
                  type="button"
                  onClick={onStopAnswer}
                  aria-label="Selesai jawab"
                  className="flex size-16 items-center justify-center rounded-full bg-[#B3261E] text-white shadow-[0_10px_26px_rgba(179,38,30,0.3)] transition duration-150 hover:bg-[#9c2218] active:scale-[0.97] focus-visible:outline-[#B3261E] sm:size-[4.5rem]"
                >
                  <span aria-hidden="true" className="size-4 rounded-[2px] bg-white" />
                </button>
                <span className="text-base font-semibold text-ink">Selesai jawab</span>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onStartAnswer}
                  disabled={micBusy}
                  aria-label={micIssue ? "Jawab ulang" : "Mulai jawab"}
                  className="flex size-16 items-center justify-center rounded-full bg-navy text-white shadow-[0_10px_26px_rgba(59,81,131,0.28)] transition duration-150 hover:bg-navy-dark active:scale-[0.97] disabled:bg-[#C5CAD6] disabled:shadow-none sm:size-[4.5rem]"
                >
                  <MicIcon />
                </button>
                <span className={`text-base font-semibold ${micBusy ? "text-muted" : "text-ink"}`}>
                  {micIssue ? "Jawab ulang" : "Mulai jawab"}
                </span>
                {!micBusy && !micIssue && (
                  <span className="text-sm text-muted">Tarik napas dulu juga boleh.</span>
                )}
              </>
            )}
          </div>

          {isRecording && maxMs - elapsedMs <= ANSWER_WARNING_MS && (
            <p role="alert" className="font-semibold text-red-700">Waktu hampir habis: jawaban terkirim otomatis.</p>
          )}
          {!isRecording && !isThinking && (
            <p className="text-sm text-muted">Maksimal {Math.round(maxMs / 60_000)} menit per jawaban.</p>
          )}
          {!isRecording && !isThinking && canResend && (
            <button type="button" onClick={onResend} className="min-h-11 rounded-full border border-navy px-5 py-2 font-semibold text-navy">Kirim ulang jawaban terakhir</button>
          )}
          {error && (
            <div
              role="alert"
              className="flex w-full max-w-md flex-col items-center gap-2.5 rounded-[20px] bg-[#F7E0DE] px-4 py-3 text-sm text-[#7a1a14]"
            >
              <p>{error}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-9 items-center justify-center rounded-full bg-navy px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Coba lagi
                </button>
              )}
            </div>
          )}

          {(answeredCount > 0 || isFollowup) && !isRecording && !micBusy && (
            <button
              type="button"
              onClick={onEnd}
              className="inline-flex min-h-10 items-center rounded-full px-4 py-1.5 text-xs font-semibold text-muted underline-offset-4 transition hover:text-ink hover:underline"
            >
              Akhiri tanya jawab
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
