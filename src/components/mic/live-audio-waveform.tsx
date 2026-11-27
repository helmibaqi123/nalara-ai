"use client";

type LiveAudioWaveformProps = {
  /** Level audio 0..1 */
  level: number;
  /** Amplitudo per pita frekuensi (0..1), opsional */
  bands?: number[];
  active: boolean;
};

const DEFAULT_BARS = 16;

export function LiveAudioWaveform({ level, bands, active }: LiveAudioWaveformProps) {
  const barValues =
    bands && bands.length > 0
      ? bands
      : Array.from({ length: DEFAULT_BARS }, (_, index) => {
          const centerOffset = Math.abs(index - (DEFAULT_BARS - 1) / 2) / (DEFAULT_BARS / 2);
          const envelope = Math.max(0.25, 1 - centerOffset * 0.7);
          return active ? Math.min(1, level * envelope) : 0.08;
        });

  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-full items-center justify-center gap-1.5 rounded-2xl border border-warm-border/70 bg-cream/65 px-4 py-2"
    >
      {barValues.map((value, idx) => {
        const clamped = Math.max(0.08, Math.min(1, active ? value : 0.08));
        const heightPct = Math.round(clamped * 100);
        const isButter = idx % 4 === 1;

        return (
          <span
            key={idx}
            className={`w-1.5 rounded-full transition-[height,opacity] duration-100 ease-out motion-reduce:transition-none ${
              active
                ? isButter
                  ? "bg-butter shadow-[0_0_6px_rgba(245,226,131,0.5)]"
                  : "bg-navy"
                : "bg-navy/25"
            }`}
            style={{
              height: `${heightPct}%`,
              opacity: active ? 0.55 + clamped * 0.45 : 0.45,
            }}
          />
        );
      })}
    </div>
  );
}
