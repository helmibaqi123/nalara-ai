export type AudioLevelCategory = "none" | "low" | "ok" | "high";

export function AudioLevelIndicator({ category }: { category: AudioLevelCategory }) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div
        role="status"
        aria-live="polite"
        className="grid grid-cols-3 items-center rounded-full bg-cream p-1"
      >
        <div
          className={`flex min-h-9 items-center justify-center rounded-full px-3 text-xs font-semibold transition duration-200 ${
            category === "low"
              ? "bg-amber-700 text-white shadow-2xs"
              : "text-muted"
          }`}
        >
          Pelan
        </div>

        <div
          className={`flex min-h-9 items-center justify-center rounded-full px-3 text-xs font-semibold transition duration-200 ${
            category === "ok"
              ? "bg-emerald-800 text-white shadow-2xs"
              : "text-muted"
          }`}
        >
          Pas
        </div>

        <div
          className={`flex min-h-9 items-center justify-center rounded-full px-3 text-xs font-semibold transition duration-200 ${
            category === "high"
              ? "bg-red-700 text-white shadow-2xs"
              : "text-muted"
          }`}
        >
          Terlalu keras
        </div>
      </div>

      <div className="grid grid-cols-3 text-center text-[11px] font-medium">
        <span className={category === "low" ? "font-semibold text-amber-800" : "text-muted"}>
          Pelan
        </span>
        <span className={category === "ok" ? "font-semibold text-emerald-800" : "text-muted"}>
          Pas
        </span>
        <span className={category === "high" ? "font-semibold text-red-700" : "text-muted"}>
          Terlalu keras
        </span>
      </div>
    </div>
  );
}
