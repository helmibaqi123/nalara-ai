import Link from "next/link";

type DashboardEmptyStateProps = {
  quotaRemaining: number;
};

export function DashboardEmptyState({ quotaRemaining }: DashboardEmptyStateProps) {
  const exhausted = quotaRemaining <= 0;

  return (
    <section
      aria-labelledby="empty-state-heading"
      className="animate-fade-up rounded-[1.5rem] bg-butter p-7 text-ink shadow-[0_8px_26px_rgba(32,37,52,0.05)] sm:p-10"
    >
      <div className="flex max-w-xl flex-col gap-4">
        <h2
          id="empty-state-heading"
          className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
        >
          Belum ada sesi.
        </h2>

        <p className="text-sm leading-relaxed text-ink/85 sm:text-[15px]">
          Mulai latihan pertamamu: unggah deck PDF, presentasikan dengan suara sesuai durasi pilihanmu,
          lalu jawab pertanyaan lisan dari penguji AI.
        </p>

        <div className="pt-1">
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
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.22)] transition duration-150 hover:bg-navy-dark active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Mulai latihan
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
