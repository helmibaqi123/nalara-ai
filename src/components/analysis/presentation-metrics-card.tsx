function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

type PresentationMetricsCardProps = {
  durationMs: number | null;
  targetMs: number | null;
  wpm: number | null;
  loading?: boolean;
};

export function PresentationMetricsCard({
  durationMs,
  targetMs,
  wpm,
  loading = false,
}: PresentationMetricsCardProps) {
  const isOvertime =
    durationMs !== null && targetMs !== null && durationMs > targetMs;

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
      {/* Durasi presentasi */}
      <div className="flex flex-col gap-1 rounded-2xl bg-cream px-5 py-4 text-left">
        {loading && durationMs === null ? (
          <div className="flex flex-col gap-2 animate-pulse motion-reduce:animate-none">
            <div className="h-8 w-20 rounded-lg bg-warm-border/70" />
            <div className="h-3.5 w-16 rounded bg-warm-border/60" />
          </div>
        ) : (
          <>
            <p className="font-display text-3xl font-extrabold tracking-tight tabular-nums text-ink">
              {durationMs !== null ? formatClock(durationMs) : "—"}
            </p>
            <p className="text-xs text-muted">
              {targetMs !== null ? `dari ${formatClock(targetMs)}` : "Durasi presentasi"}
              {isOvertime && (
                <span className="ml-1.5 font-semibold text-rust">· Lewat waktu</span>
              )}
            </p>
          </>
        )}
      </div>

      {/* Kecepatan bicara (info saja, bukan skor) */}
      <div className="flex flex-col gap-1 rounded-2xl bg-cream px-5 py-4 text-left">
        {loading && wpm === null ? (
          <div className="flex flex-col gap-2 animate-pulse motion-reduce:animate-none">
            <div className="h-8 w-16 rounded-lg bg-warm-border/70" />
            <div className="h-3.5 w-20 rounded bg-warm-border/60" />
          </div>
        ) : (
          <>
            <p className="font-display text-3xl font-extrabold tracking-tight tabular-nums text-ink">
              {wpm !== null ? Math.round(wpm) : "—"}
            </p>
            <p className="text-xs text-muted">
              {wpm !== null ? "kata/menit" : "Kecepatan belum tersedia"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
