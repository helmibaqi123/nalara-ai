"use client";

import { ExaminerHeader } from "@/components/qa/examiner-header";
import { ExaminerOrb, type OrbMood } from "@/components/qa/examiner-orb";
import type { QaViewProps } from "@/components/types";

// Desain dari tim frontend (orb penguji); teks, tombol, dan batas waktu mengikuti main.
type Props = QaViewProps & {
  /** Nama role sesi, mis. "Dosen penguji". */
  roleLabel?: string;
  /** Sama dengan ANSWER_WARNING_MS di lib/limits. */
  warningMs?: number;
};

// m:ss, sama dengan formatClock di features/recording/media.
function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, "0")}`;
}

const MicIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-7">
    <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const SECONDARY =
  "inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-warm-border bg-white px-5 text-sm font-semibold text-navy transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";

export function QaView({
  answeredCount,
  targetCount,
  questionText,
  isFollowup,
  phase,
  busy = false,
  elapsedMs,
  maxMs,
  error,
  canResend,
  onResend,
  onReplay,
  onStartAnswer,
  onStopAnswer,
  onEnd,
  roleLabel = "Penguji AI",
  warningMs = 30_000,
}: Props) {
  const isThinking = phase === "thinking";
  const isRecording = phase === "recording";
  const isLocked = isThinking || busy;
  const idle = phase === "speaking" || phase === "ready";
  const minutes = Math.round(maxMs / 60_000);
  const warning = isRecording && maxMs - elapsedMs <= warningMs;

  const mood: OrbMood = isRecording ? "listening" : isThinking ? "thinking" : phase === "speaking" ? "speaking" : "ready";
  const status = {
    speaking: "Penguji membacakan pertanyaan.",
    ready: `Tekan Mulai jawab saat kamu siap. Maksimal ${minutes} menit per jawaban.`,
    recording: "Merekam jawabanmu.",
    thinking: "Penguji sedang berpikir.",
  }[phase];

  return (
    <div className="flex w-full flex-col gap-6">
      <ExaminerHeader
        roleLabel={roleLabel}
        currentNumber={Math.min(answeredCount + 1, targetCount)}
        targetCount={targetCount}
        answeredCount={answeredCount}
      />

      <section aria-label="Sesi tanya jawab" className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <ExaminerOrb mood={mood} />
        <p role="status" aria-live="polite" className="mt-6 text-sm font-semibold text-ink">
          {status}
        </p>

        <div className="mt-8 flex w-full flex-col items-center gap-5 sm:mt-10">
          {isFollowup && (
            <span className="inline-flex items-center rounded-full bg-rust px-4 py-1 text-sm font-semibold text-white">
              Pertanyaan lanjutan
            </span>
          )}

          <h1
            className={`font-display text-xl leading-[1.3] font-extrabold tracking-tight break-words text-pretty transition-colors sm:text-3xl ${
              isThinking ? "text-ink/40" : "text-ink"
            }`}
          >
            {questionText}
          </h1>

          {idle && (
            <button
              type="button"
              onClick={onReplay}
              disabled={isLocked}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-navy transition hover:bg-warm-border/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
                <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>Putar ulang</span>
            </button>
          )}

          <div className="mt-4 flex flex-col items-center gap-2">
            {isRecording ? (
              <>
                <span className="inline-flex items-center gap-2 font-display text-base font-extrabold tabular-nums text-[#B3261E]">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-[#B3261E]" />
                  {formatClock(Math.min(elapsedMs, maxMs))} dari {formatClock(maxMs)}
                </span>
                {warning && (
                  <p role="alert" className="rounded-full bg-[#F7E0DE] px-4 py-1.5 text-sm font-semibold text-[#B3261E]">
                    Waktu hampir habis: jawaban terkirim otomatis.
                  </p>
                )}
                <span className="relative grid place-items-center">
                  {/* Denyut: tanda jelas bahwa mikrofon sedang merekam. */}
                  <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#B3261E]/25 motion-reduce:hidden" />
                  <button
                    type="button"
                    onClick={onStopAnswer}
                    aria-label="Selesai jawab"
                    className="relative flex size-20 items-center justify-center rounded-full bg-[#B3261E] text-white shadow-[0_10px_26px_rgba(179,38,30,0.3)] transition duration-150 hover:bg-[#9c2218] active:scale-[0.97] sm:size-[4.5rem]"
                  >
                    <span aria-hidden="true" className="size-5 rounded-[3px] bg-white" />
                  </button>
                </span>
                <span className="text-base font-semibold text-ink">Selesai jawab</span>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onStartAnswer}
                  disabled={isLocked}
                  aria-busy={isLocked}
                  aria-label="Mulai jawab"
                  className="flex size-20 items-center justify-center rounded-full bg-navy text-white shadow-[0_10px_26px_rgba(59,81,131,0.28)] transition duration-150 hover:scale-105 hover:bg-navy-dark active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-[#C5CAD6] disabled:shadow-none sm:size-[4.5rem]"
                >
                  <MicIcon />
                </button>
                <span className={`text-base font-semibold ${isLocked ? "text-muted" : "text-ink"}`}>Mulai jawab</span>
              </>
            )}
          </div>

          {error && (
            <p role="alert" className="w-full max-w-md rounded-[20px] bg-[#F7E0DE] px-4 py-3 text-sm text-[#7a1a14]">
              {error}
            </p>
          )}

          {idle && (canResend || answeredCount > 0 || isFollowup) && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {canResend && (
                <button type="button" onClick={onResend} disabled={isLocked} className={SECONDARY}>
                  Kirim ulang jawaban terakhir
                </button>
              )}
              {(answeredCount > 0 || isFollowup) && (
                <button type="button" onClick={onEnd} disabled={isLocked} className={SECONDARY}>
                  Akhiri tanya jawab
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
