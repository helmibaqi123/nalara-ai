"use client";

import type { HistoryFilter } from "@/components/history/types";

const FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "completed", label: "Selesai" },
  { id: "unfinished", label: "Belum selesai" },
];

type SessionHistoryFiltersProps = {
  value: HistoryFilter;
  onChange: (next: HistoryFilter) => void;
};

export function SessionHistoryFilters({ value, onChange }: SessionHistoryFiltersProps) {
  return (
    <div role="group" aria-label="Filter riwayat latihan" className="flex flex-wrap items-center gap-2">
      {FILTERS.map((filter) => {
        const active = value === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(filter.id)}
            className={`inline-flex min-h-10 cursor-pointer items-center rounded-full px-4 py-1.5 text-sm font-semibold transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
              active
                ? "bg-navy text-white shadow-[0_4px_12px_rgba(59,81,131,0.2)]"
                : "border border-warm-border bg-white text-ink hover:border-navy/40 hover:bg-white/80"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
