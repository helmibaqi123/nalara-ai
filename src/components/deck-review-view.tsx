import { DeckFindingsCard, type DeckTermFinding } from "@/components/deck/deck-findings-card";
import { DeckReviewActions } from "@/components/deck/deck-review-actions";
import { DeckReviewHeader } from "@/components/deck/deck-review-header";
import { DeckStructureCard } from "@/components/deck/deck-structure-card";
import { SlideAnalysisTable } from "@/components/deck/slide-analysis-table";
import type { DeckReviewViewProps } from "@/components/types";

type ExtendedDeckReviewViewProps = DeckReviewViewProps & {
  findings?: DeckTermFinding[];
  busy?: boolean;
  error?: string | null;
};

export function DeckReviewView({
  slides,
  relevance,
  relevanceReason,
  structureItems,
  onReplaceDeck,
  onContinue,
  findings,
  busy = false,
  error = null,
}: ExtendedDeckReviewViewProps) {
  return (
    <section className="flex flex-col gap-6">
      <DeckReviewHeader relevance={relevance} relevanceReason={relevanceReason} />

      <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr] lg:items-start">
        <SlideAnalysisTable slides={slides} />

        <div className="flex flex-col gap-5">
          <DeckStructureCard items={structureItems} />
          <DeckFindingsCard findings={findings} slides={slides} />
        </div>
      </div>

      <DeckReviewActions
        relevance={relevance}
        busy={busy}
        error={error}
        onReplaceDeck={onReplaceDeck}
        onContinue={onContinue}
      />
    </section>
  );
}
