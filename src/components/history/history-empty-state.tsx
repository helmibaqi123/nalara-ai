import Link from "next/link";

import type { HistoryFilter } from "@/components/history/types";

type HistoryEmptyStateProps = {
  mode: "no_history" | "no_filter_match";
  filter?: HistoryFilter;
  quotaRemaining?: number;
  onResetFilter?: () => void;
};

export function HistoryEmptyState({
  mode,
  filter = "all",
  quotaRemaining = 1,
  onResetFilter,
}: HistoryEmptyStateProps) {
  if (mode === "no_filter_match") {
    const message =
      filter === "completed"
        ? "Belum ada sesi yang selesai."
        : "Tidak ada sesi yang belum selesai.";

    return (
      <section className="animate-fade-up flex flex-col items-center justify-center gap-4 rounded-[1.5rem] border border-warm-border bg-white px-6 py-14 text-center shadow-[0_6px_22px_rgba(32,37,52,0.03)]">
        <h2 className="font-display text-xl font-extrabold text-ink">{message}</h2>
        <p className="max-w-sm text-sm text-muted">
          Coba pilih filter lain untuk melihat sesi latihanmu yang lain.
        </p>
        {onResetFilter && (
          <button
            type="button"
            onClick={onResetFilter}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-navy px-5 py-2 text-sm font-semibold text-navy transition hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Lihat semua sesi
          </button>
        )}
      </section>
    );
  }

  const exhausted = quotaRemaining <= 0;

  return (
    <section className="animate-fade-up flex flex-col items-center justify-center gap-3 rounded-[1.5rem] border border-warm-border bg-white px-6 py-16 text-center shadow-[0_6px_22px_rgba(32,37,52,0.03)]">
      <h2 className="font-display text-2xl font-extrabold text-ink">Belum ada riwayat.</h2>
      <p className="max-w-sm text-sm text-muted">
        Sesi latihan yang kamu mulai akan muncul di sini.
      </p>

      <div className="pt-2">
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
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.2)] transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Mulai latihan
          </Link>
        )}
      </div>
    </section>
  );
}
