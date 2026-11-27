// Format m:ss, sama dengan formatClock di features/recording/media.
function formatMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

type RecordingTimerProps = {
  recording: boolean;
  elapsedMs: number;
  targetMs: number;
  maxReached?: boolean;
};

export function RecordingTimer({
  recording,
  elapsedMs,
  targetMs,
  maxReached = false,
}: RecordingTimerProps) {
  const remainingMs = targetMs - elapsedMs;
  const isOvertime = elapsedMs > targetMs;
  const isFinalMinute = !isOvertime && remainingMs <= 60_000;

  if (maxReached) {
    return (
      <div
        role="status"
        className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[#b92b1e] px-5 py-2 text-base font-semibold text-white"
      >
        <span>Waktu presentasi telah habis.</span>
      </div>
    );
  }

  if (!recording) {
    return (
      <div
        role="status"
        className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-white/10 px-5 py-2 text-base font-semibold text-white/90"
      >
        <span className="tabular-nums">0:00 dari {formatMmSs(targetMs)}</span>
      </div>
    );
  }

  if (isOvertime) {
    const overtimeMs = elapsedMs - targetMs;
    return (
      <div
        role="status"
        aria-live="off"
        className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[#b92b1e] px-5 py-2 text-base font-semibold text-white transition-colors duration-200"
      >
        <span aria-hidden="true" className="size-2.5 rounded-full bg-white" />
        <span className="tabular-nums">
          {formatMmSs(elapsedMs)} dari {formatMmSs(targetMs)}
          <b className="ml-3 font-display font-extrabold">Lewat waktu +{formatMmSs(overtimeMs)}</b>
        </span>
      </div>
    );
  }

  if (isFinalMinute) {
    return (
      <div
        role="status"
        aria-live="off"
        className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[#8A5A00] px-5 py-2 text-base font-semibold text-white transition-colors duration-200"
      >
        <span aria-hidden="true" className="size-2.5 rounded-full bg-white" />
        <span className="tabular-nums">
          {formatMmSs(elapsedMs)} dari {formatMmSs(targetMs)}
          <span aria-hidden="true" className="mx-3 inline-block h-5 w-px bg-white/40 align-middle" />
          Sisa 1 menit
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="off"
      className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[#b92b1e] px-5 py-2 text-base font-semibold text-white transition-colors duration-200"
    >
      <span aria-hidden="true" className="size-2.5 rounded-full bg-white" />
      <span className="tabular-nums">
        {formatMmSs(elapsedMs)} dari {formatMmSs(targetMs)}
      </span>
    </div>
  );
}
