type PresentationTimeProgressProps = {
  elapsedMs: number;
  targetMs: number;
};

export function PresentationTimeProgress({
  elapsedMs,
  targetMs,
}: PresentationTimeProgressProps) {
  const ratio = targetMs > 0 ? Math.min(100, Math.max(0, (elapsedMs / targetMs) * 100)) : 0;
  const remainingMs = targetMs - elapsedMs;
  const isOvertime = elapsedMs > targetMs;
  const isFinalMinute = !isOvertime && remainingMs <= 60_000;

  const barColor = isOvertime
    ? "bg-[#b92b1e]"
    : isFinalMinute
      ? "bg-[#b46d0d]"
      : "bg-[#4d69ad]";

  return (
    <div aria-hidden="true" className="h-1.5 w-full bg-white/10">
      <div
        className={`h-full transition-[width,background-color] duration-200 ease-linear motion-reduce:transition-none ${barColor}`}
        style={{ width: `${ratio}%` }}
      />
    </div>
  );
}
