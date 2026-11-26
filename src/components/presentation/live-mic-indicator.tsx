type LiveMicIndicatorProps = {
  level: number;
  disconnected?: boolean;
};

const BAR_WEIGHTS = [0.45, 0.8, 1, 0.7, 0.5];

export function LiveMicIndicator({ level, disconnected = false }: LiveMicIndicatorProps) {
  if (disconnected) {
    return (
      <div
        role="alert"
        className="inline-flex items-center gap-1.5 rounded-full bg-red-950/70 px-2.5 py-1 text-[11px] font-semibold text-red-200"
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-red-400" />
        <span>Mic terputus</span>
      </div>
    );
  }

  return (
    <div
      aria-label="Indikator mikrofon aktif"
      className="flex h-6 items-center gap-1 px-1.5"
    >
      {BAR_WEIGHTS.map((weight, index) => {
        const clamped = Math.max(0.2, Math.min(1, level * weight * 1.4));
        const heightPx = Math.round(6 + clamped * 12);
        return (
          <span
            key={index}
            aria-hidden="true"
            className={`w-1 rounded-full transition-[height,background-color] duration-100 motion-reduce:transition-none ${
              level > 0.04 ? "bg-emerald-400" : "bg-white/30"
            }`}
            style={{ height: `${heightPx}px` }}
          />
        );
      })}
    </div>
  );
}
