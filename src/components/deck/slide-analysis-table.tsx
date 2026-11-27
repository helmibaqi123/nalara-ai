import type { SlideMetric } from "@/components/types";

function getSlideNotes(slide: SlideMetric): string[] {
  const notes: string[] = [];
  if (slide.flags.dense) {
    notes.push(`Terlalu padat · ${slide.word_count} kata`);
  }
  if (slide.flags.small_font && slide.min_font_size_pt !== null) {
    notes.push(`Huruf ${slide.min_font_size_pt}pt`);
  } else if (slide.min_font_size_pt === null) {
    notes.push("Ukuran huruf tidak terbaca");
  }
  return notes;
}

export function SlideAnalysisTable({ slides }: { slides: SlideMetric[] }) {
  return (
    <section
      aria-labelledby="slide-table-heading"
      className="animate-fade-up flex flex-col gap-4 rounded-[1.5rem] border border-warm-border bg-white p-5 shadow-[0_6px_22px_rgba(32,37,52,0.03)] sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="slide-table-heading" className="font-display text-lg font-extrabold text-ink">
          Slide
        </h2>
        <span className="text-xs font-medium text-muted">{slides.length} slide</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-y-1.5 text-left text-sm">
          <thead>
            <tr className="text-xs font-semibold text-muted">
              <th scope="col" className="w-10 px-3 py-2">
                #
              </th>
              <th scope="col" className="px-3 py-2">
                Judul
              </th>
              <th scope="col" className="w-20 px-3 py-2 text-right">
                Kata
              </th>
              <th scope="col" className="w-24 px-3 py-2 text-right">
                Huruf
              </th>
              <th scope="col" className="px-3 py-2">
                Catatan
              </th>
            </tr>
          </thead>
          <tbody>
            {slides.map((slide) => {
              const hasIssue = slide.flags.dense || slide.flags.small_font;
              const notes = getSlideNotes(slide);

              return (
                <tr
                  key={slide.slide_no}
                  className={hasIssue ? "bg-rust-soft text-ink" : "bg-white text-ink"}
                >
                  <td className="rounded-l-xl px-3 py-3 font-medium tabular-nums text-muted">
                    {slide.slide_no}
                  </td>
                  <td className="px-3 py-3 font-medium break-words">
                    {slide.title?.trim() || (
                      <span className="font-normal italic text-muted">Tanpa judul</span>
                    )}
                  </td>
                  <td
                    className={`px-3 py-3 text-right tabular-nums ${
                      slide.flags.dense ? "font-bold text-rust" : "text-ink"
                    }`}
                  >
                    {slide.word_count}
                  </td>
                  <td
                    className={`px-3 py-3 text-right tabular-nums ${
                      slide.flags.small_font ? "font-bold text-rust" : "text-ink"
                    }`}
                  >
                    {slide.min_font_size_pt !== null ? `${slide.min_font_size_pt}pt` : "—"}
                  </td>
                  <td className="rounded-r-xl px-3 py-3">
                    {notes.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {notes.map((note) => (
                          <span
                            key={note}
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              hasIssue
                                ? "bg-white text-rust shadow-2xs"
                                : "bg-cream text-muted"
                            }`}
                          >
                            {note}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
