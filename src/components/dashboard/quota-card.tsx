import type { QuotaData } from "@/components/dashboard/types";

function formatResetTime(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function QuotaCard({ quota }: { quota: QuotaData }) {
  const remaining = Math.max(quota.dailyLimit - quota.usedLast24h, 0);
  const exhausted = remaining === 0;
  const resetTime = formatResetTime(quota.resetsAt);

  return (
    <section
      aria-labelledby="quota-heading"
      className="animate-fade-up flex flex-col justify-between gap-3 rounded-[1.5rem] bg-butter p-6 text-ink shadow-[0_6px_22px_rgba(32,37,52,0.04)]"
    >
      <div className="flex flex-col gap-1">
        <h2 id="quota-heading" className="font-sans text-xs font-semibold tracking-wide text-ink/80">
          Kuota 24 jam
        </h2>
        <p className="font-display text-4xl font-extrabold tracking-tight text-ink">
          {quota.usedLast24h}/{quota.dailyLimit}
        </p>
      </div>

      <div className="flex flex-col gap-1 text-xs leading-relaxed text-ink/85">
        <p>
          {quota.usedLast24h}/{quota.dailyLimit} sesi digunakan ·{" "}
          <strong className="font-semibold text-ink">Sisa {remaining} sesi</strong>
        </p>
        {exhausted && (
          <p className="font-medium text-rust">
            Kuota sesi 24 jam sudah habis.
            {resetTime ? ` Tersedia lagi mulai ${resetTime}.` : " Silakan tunggu hingga kuota pulih."}
          </p>
        )}
      </div>
    </section>
  );
}
