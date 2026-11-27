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
};

// Teks sama dengan tampilan main: "m:ss dari m:ss", ditambah "Lewat waktu" bila melewati target.
// Warna hanya penanda visual: merah saat merekam, kuning tua di menit terakhir.
export function RecordingTimer({ recording, elapsedMs, targetMs }: RecordingTimerProps) {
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

  const isOvertime = elapsedMs > targetMs;
  const isFinalMinute = !isOvertime && targetMs - elapsedMs <= 60_000;

  return (
    <div
      role="status"
      aria-live="off"
      className={`inline-flex min-h-11 items-center gap-2.5 rounded-full px-5 py-2 text-base font-semibold text-white transition-colors duration-200 ${
        isFinalMinute ? "bg-[#8A5A00]" : "bg-[#b92b1e]"
      }`}
    >
      <span aria-hidden="true" className="size-2.5 rounded-full bg-white" />
      <span className="tabular-nums">
        {formatMmSs(elapsedMs)} dari {formatMmSs(targetMs)}
        {isOvertime && <b className="ml-3 font-display font-extrabold">Lewat waktu</b>}
      </span>
    </div>
  );
}
