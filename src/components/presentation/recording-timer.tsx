function formatMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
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
        className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[#b92b1e] px-4 py-1.5 text-xs font-semibold text-white"
      >
        <span>Waktu presentasi telah habis.</span>
      </div>
    );
  }

  if (!recording) {
    return (
      <div
        role="status"
        className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/90"
      >
        <span>Siap merekam · Target {formatMmSs(targetMs)}</span>
      </div>
    );
  }

  if (isOvertime) {
    const overtimeMs = elapsedMs - targetMs;
    return (
      <div
        role="status"
        aria-live="off"
        className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[#b92b1e] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-200"
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-white" />
        <span className="tabular-nums">Lewat waktu +{formatMmSs(overtimeMs)}</span>
      </div>
    );
  }

  if (isFinalMinute) {
    return (
      <div
        role="status"
        aria-live="off"
        className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[#92580a] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-200"
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-white" />
        <span className="tabular-nums">
          Merekam {formatMmSs(elapsedMs)} / {formatMmSs(targetMs)} · Sisa 1 menit
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="off"
      className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[#b92b1e] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-200"
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-white" />
      <span className="tabular-nums">
        Merekam {formatMmSs(elapsedMs)} / {formatMmSs(targetMs)}
      </span>
    </div>
  );
}
