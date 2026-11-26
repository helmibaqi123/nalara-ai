export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat dashboard"
      className="flex flex-col gap-6 animate-pulse motion-reduce:animate-none"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-9 w-72 max-w-full rounded-xl bg-warm-border/70" />
        <div className="h-11 w-36 rounded-full bg-warm-border/70" />
      </div>

      <div className="h-14 w-full rounded-2xl bg-butter/45" />

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="flex flex-col gap-5">
          <div className="h-48 rounded-[1.5rem] bg-navy/25" />
          <div className="h-44 rounded-[1.5rem] border border-warm-border bg-white/70" />
        </div>
        <div className="flex flex-col gap-5">
          <div className="h-36 rounded-[1.5rem] bg-butter/45" />
          <div className="h-52 rounded-[1.5rem] border border-warm-border bg-white/70" />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="h-6 w-32 rounded-lg bg-warm-border/70" />
        <div className="h-18 rounded-2xl border border-warm-border bg-white/70" />
        <div className="h-18 rounded-2xl border border-warm-border bg-white/70" />
      </div>
    </div>
  );
}
