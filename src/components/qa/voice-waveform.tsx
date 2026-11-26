import type { QaPhase } from "@/components/types";

type VoiceWaveformProps = {
  phase: QaPhase;
  micLevel?: number;
  bands?: number[];
};

const SPEAKING_HEIGHTS = [35, 65, 90, 50, 80, 45, 70];
const RECORDING_WEIGHTS = [0.4, 0.7, 0.95, 1, 0.85, 0.65, 0.45];

export function VoiceWaveform({
  phase,
  micLevel = 0,
  bands,
}: VoiceWaveformProps) {
  if (phase === "thinking") {
    return (
      <div role="status" className="inline-flex items-center gap-2 text-sm font-medium text-ink">
        <span>Penguji sedang berpikir</span>
        <span aria-hidden="true" className="inline-flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-navy animate-pulse motion-reduce:animate-none" />
          <span
            className="size-1.5 rounded-full bg-navy/60 animate-pulse motion-reduce:animate-none"
            style={{ animationDelay: "180ms" }}
          />
          <span
            className="size-1.5 rounded-full bg-navy/35 animate-pulse motion-reduce:animate-none"
            style={{ animationDelay: "360ms" }}
          />
        </span>
      </div>
    );
  }

  if (phase === "speaking") {
    return (
      <div className="flex flex-col items-center gap-2">
        <div aria-hidden="true" className="flex h-7 items-center gap-1.5">
          {SPEAKING_HEIGHTS.map((height, index) => (
            <span
              key={index}
              className={`w-1.5 rounded-full animate-pulse motion-reduce:animate-none ${
                index % 3 === 1 ? "bg-butter" : "bg-navy"
              }`}
              style={{
                height: `${height}%`,
                animationDelay: `${index * 100}ms`,
                animationDuration: "1.1s",
              }}
            />
          ))}
        </div>
        <p role="status" className="text-xs font-medium text-navy">
          Penguji sedang berbicara.
        </p>
      </div>
    );
  }

  if (phase === "recording") {
    const values =
      bands && bands.length >= 7
        ? bands.slice(0, 7)
        : RECORDING_WEIGHTS.map((w) => Math.max(0.18, Math.min(1, micLevel * w * 1.45)));

    return (
      <div aria-hidden="true" className="flex h-7 items-center gap-1">
        {values.map((val, index) => (
          <span
            key={index}
            className="w-1 rounded-full bg-[#b92b1e] transition-[height] duration-100 motion-reduce:transition-none"
            style={{ height: `${Math.round(Math.max(0.2, Math.min(1, val)) * 100)}%` }}
          />
        ))}
      </div>
    );
  }

  return null;
}
