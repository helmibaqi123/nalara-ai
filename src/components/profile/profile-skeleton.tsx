export function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat profil akun"
      className="flex flex-col gap-6 animate-pulse motion-reduce:animate-none"
    >
      <div className="flex flex-col gap-2">
        <div className="h-9 w-36 rounded-xl bg-warm-border/70" />
        <div className="h-4 w-64 rounded-lg bg-warm-border/60" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="h-64 rounded-[1.5rem] border border-warm-border bg-white/75" />
        <div className="h-64 rounded-[1.5rem] border border-warm-border bg-white/75" />
      </div>

      <div className="h-24 rounded-[1.5rem] border border-red-200 bg-white/75" />
    </div>
  );
}
