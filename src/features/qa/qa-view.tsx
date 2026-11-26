// Tampilan sementara; digantikan komponen QaView dari frontend (props sama, lihat contract.md).
import type { QaViewProps } from "@/components/types";
import { formatClock } from "@/features/recording/media";
import { ANSWER_WARNING_MS } from "@/lib/limits";

const primary = "rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-50";
const secondary = "rounded-lg border border-neutral-400 px-5 py-3 disabled:opacity-50";

export function QaView(props: QaViewProps) {
  const { answeredCount, targetCount, questionText, isFollowup, phase, elapsedMs, maxMs, error } = props;
  const idle = phase === "speaking" || phase === "ready";
  const minutes = Math.round(maxMs / 60_000);
  const warning = phase === "recording" && maxMs - elapsedMs <= ANSWER_WARNING_MS;
  const status = {
    speaking: "Penguji membacakan pertanyaan.",
    ready: `Tekan Mulai jawab saat kamu siap. Maksimal ${minutes} menit per jawaban.`,
    recording: "Merekam jawabanmu.",
    thinking: "Penguji sedang berpikir.",
  }[phase];

  return (
    <section className="flex flex-col gap-4 break-words">
      <p className="text-sm text-neutral-600">
        Pertanyaan {Math.min(answeredCount + 1, targetCount)} dari {targetCount}
        {isFollowup && " (lanjutan)"}
      </p>
      <p className="rounded-lg border border-neutral-300 p-4 text-lg">{questionText}</p>
      <p role="status">{status}</p>
      {phase === "recording" && (
        <p className="font-mono text-lg">
          {formatClock(Math.min(elapsedMs, maxMs))} dari {formatClock(maxMs)}
        </p>
      )}
      {warning && (
        <p role="alert" className="font-medium text-red-700">
          Waktu hampir habis: jawaban terkirim otomatis.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {idle && (
          <>
            <button type="button" className={primary} onClick={props.onStartAnswer}>
              Mulai jawab
            </button>
            <button type="button" className={secondary} onClick={props.onReplay}>
              Putar ulang
            </button>
          </>
        )}
        {phase === "recording" && (
          <button type="button" className="rounded-lg bg-red-700 px-5 py-3 text-white" onClick={props.onStopAnswer}>
            Selesai jawab
          </button>
        )}
        {idle && (answeredCount > 0 || isFollowup) && (
          <button type="button" className={secondary} onClick={props.onEnd}>
            Akhiri tanya jawab
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {idle && props.canResend && (
        <button type="button" className={`self-start ${secondary}`} onClick={props.onResend}>
          Kirim ulang jawaban terakhir
        </button>
      )}
    </section>
  );
}
