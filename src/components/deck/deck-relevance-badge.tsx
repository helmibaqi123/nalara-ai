import type { Relevance } from "@/components/types";

export function DeckRelevanceBadge({ relevance }: { relevance: Relevance | null }) {
  if (relevance === "sesuai") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
          <path
            d="M3.5 8.2L6.5 11.2L12.5 5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Sesuai</span>
      </span>
    );
  }

  if (relevance === "sebagian") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf0c2] px-3.5 py-1 text-xs font-semibold text-ink">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 5v3.5M8 11h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span>Sebagian sesuai</span>
      </span>
    );
  }

  if (relevance === "tidak") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1 text-xs font-semibold text-red-800">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span>Tidak sesuai</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-1 text-xs font-semibold text-neutral-700">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 5v3.2l2 1.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span>Analisis AI belum tersedia</span>
    </span>
  );
}
