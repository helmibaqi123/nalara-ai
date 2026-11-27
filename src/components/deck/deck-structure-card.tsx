import type { StructureItem } from "@/components/types";

function formatStructureLabel(item: StructureItem): string {
  const cleaned = item.id.replace(/^section:/i, "").trim();
  if (!cleaned) return item.note;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function DeckStructureCard({ items }: { items: StructureItem[] }) {
  return (
    <section
      aria-labelledby="deck-structure-heading"
      className="animate-fade-up flex flex-col gap-4 rounded-[1.5rem] bg-navy p-6 text-cream shadow-[0_10px_28px_rgba(25,38,64,0.14)]"
    >
      <h2 id="deck-structure-heading" className="font-display text-lg font-extrabold text-white">
        Alur
      </h2>

      {items.length === 0 ? (
        <p className="text-sm leading-relaxed text-cream/80">
          Pemeriksaan struktur dan alur oleh AI belum tersedia untuk sesi ini.
        </p>
      ) : (
        <ul className="flex flex-col gap-3 text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {item.pass ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="mt-0.5 size-4 shrink-0 text-butter"
                  >
                    <path
                      d="M3.5 8.2L6.5 11.2L12.5 5"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="mt-0.5 size-4 shrink-0 text-[#f3a892]"
                  >
                    <path
                      d="M4.5 4.5l7 7M11.5 4.5l-7 7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}

                <div className="flex flex-col gap-0.5">
                  <span className={item.pass ? "font-medium text-white" : "text-cream/80"}>
                    {formatStructureLabel(item)}
                  </span>
                  {item.note && (
                    <span className="text-xs leading-relaxed text-cream/70">{item.note}</span>
                  )}
                </div>
              </div>

              {item.slide_no !== null && (
                <span className="shrink-0 text-xs font-semibold text-[#f3a892]">
                  slide {item.slide_no}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
