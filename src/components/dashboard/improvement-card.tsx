import type { ImprovementAspect } from "@/components/dashboard/types";

export function ImprovementCard({ aspects }: { aspects: ImprovementAspect[] }) {
  if (aspects.length === 0) return null;

  return (
    <section
      aria-labelledby="improvement-heading"
      className="animate-fade-up flex flex-col gap-4 rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_6px_22px_rgba(32,37,52,0.03)]"
    >
      <h2 id="improvement-heading" className="font-display text-base font-extrabold text-ink">
        Paling perlu dilatih
      </h2>

      <ul className="flex flex-col gap-4">
        {aspects.slice(0, 3).map((aspect) => {
          const clamped = Math.max(0, Math.min(100, Math.round(aspect.score)));
          return (
            <li key={aspect.aspectId} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-ink">
                  {aspect.label}
                  {aspect.isEstimate && (
                    <span className="ml-1.5 text-xs font-normal text-muted">(perkiraan)</span>
                  )}
                </span>
                <span className="font-display font-extrabold tabular-nums text-ink">{clamped}</span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={clamped}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${aspect.label}: ${clamped} dari 100`}
                className="h-2 w-full overflow-hidden rounded-full bg-[#e8ecf5]"
              >
                <div
                  className="h-full rounded-full bg-navy transition-[width] duration-300 ease-out motion-reduce:transition-none"
                  style={{ width: `${clamped}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
