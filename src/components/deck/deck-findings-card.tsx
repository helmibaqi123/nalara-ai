import type { SlideMetric } from "@/components/types";

export type DeckTermFinding = {
  term: string;
  slideNo: number | null;
  advice: string;
};

type DeckFindingsCardProps = {
  findings?: DeckTermFinding[];
  slides: SlideMetric[];
};

export function DeckFindingsCard({ findings = [], slides }: DeckFindingsCardProps) {
  const flaggedSlides = slides.filter((s) => s.flags.dense || s.flags.small_font);

  if (findings.length === 0 && flaggedSlides.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="deck-findings-heading"
      className="animate-fade-up flex flex-col gap-4 rounded-[1.5rem] bg-butter p-6 text-ink shadow-[0_6px_22px_rgba(32,37,52,0.04)]"
    >
      <h2 id="deck-findings-heading" className="font-display text-lg font-extrabold text-ink">
        {findings.length > 0 ? "Istilah yang perlu dicek" : "Slide yang perlu dirapikan"}
      </h2>

      {findings.length > 0 ? (
        <ul className="flex flex-col gap-3.5 text-sm">
          {findings.map((finding) => (
            <li key={`${finding.term}-${finding.slideNo ?? "x"}`} className="flex flex-col gap-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <strong className="font-semibold text-ink">&ldquo;{finding.term}&rdquo;</strong>
                {finding.slideNo !== null && (
                  <span className="shrink-0 text-xs font-semibold text-ink/75">
                    slide {finding.slideNo}
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-ink/85">Saran: {finding.advice}</p>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="flex flex-col gap-2.5 text-sm">
          {flaggedSlides.slice(0, 4).map((slide) => (
            <li key={slide.slide_no} className="flex items-baseline justify-between gap-2">
              <span className="font-medium text-ink">
                Slide {slide.slide_no}
                {slide.title ? ` — ${slide.title}` : ""}
              </span>
              <span className="shrink-0 text-xs font-semibold text-rust">
                {slide.flags.dense && slide.flags.small_font
                  ? "Padat & huruf kecil"
                  : slide.flags.dense
                    ? `${slide.word_count} kata`
                    : `${slide.min_font_size_pt}pt`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
