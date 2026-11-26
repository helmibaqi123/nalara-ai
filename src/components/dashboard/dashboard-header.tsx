import Link from "next/link";

type DashboardHeaderProps = {
  displayName: string | null;
  quotaRemaining: number;
  resetsAt: string | null;
  showCta?: boolean;
};

function formatResetTime(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function DashboardHeader({
  displayName,
  quotaRemaining,
  resetsAt,
  showCta = true,
}: DashboardHeaderProps) {
  const greetingName = displayName?.trim() ? `, ${displayName.trim()}` : "";
  const resetTime = formatResetTime(resetsAt);
  const exhausted = quotaRemaining <= 0;

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[2rem]">
          Halo{greetingName}. Siap latihan lagi?
        </h1>
      </div>

      {showCta && (
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          {exhausted ? (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-full bg-disabled px-6 py-2.5 text-sm font-semibold text-white"
            >
              Mulai latihan
            </button>
          ) : (
            <Link
              href="/latihan"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.2)] transition duration-150 hover:bg-navy-dark active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Mulai latihan
            </Link>
          )}

          {exhausted && (
            <p role="status" className="text-xs leading-relaxed text-muted sm:text-right">
              Kuota 24 jam habis.{resetTime ? ` Bisa latihan lagi mulai ${resetTime}.` : " Coba lagi nanti."}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
