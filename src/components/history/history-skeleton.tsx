export function HistorySkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat riwayat latihan"
      className="flex flex-col gap-5 animate-pulse motion-reduce:animate-none"
    >
      <div className="h-9 w-52 rounded-xl bg-warm-border/70" />
      <div className="flex gap-2">
        <div className="h-10 w-24 rounded-full bg-navy/25" />
        <div className="h-10 w-24 rounded-full bg-white/80" />
        <div className="h-10 w-32 rounded-full bg-white/80" />
      </div>
      <div className="flex flex-col gap-3">
        <div className="h-20 rounded-2xl border border-warm-border bg-white/70" />
        <div className="h-20 rounded-2xl border border-warm-border bg-white/70" />
        <div className="h-20 rounded-2xl border border-warm-border bg-white/70" />
      </div>
    </div>
  );
}
