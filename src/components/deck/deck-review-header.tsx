import { DeckRelevanceBadge } from "@/components/deck/deck-relevance-badge";
import type { Relevance } from "@/components/types";

type DeckReviewHeaderProps = {
  relevance: Relevance | null;
  relevanceReason: string | null;
};

const HEADINGS: Record<Relevance, string> = {
  sesuai: "Deck kamu siap diuji.",
  sebagian: "Deck kamu masih perlu sedikit penyesuaian.",
  tidak: "Deck kamu belum sesuai.",
};

export function DeckReviewHeader({ relevance, relevanceReason }: DeckReviewHeaderProps) {
  const heading = relevance ? HEADINGS[relevance] : "Pemeriksaan teknis selesai.";
  const description =
    relevanceReason?.trim() ||
    (relevance === null
      ? "Penilaian kesesuaian tema oleh AI belum tersedia untuk sesi ini. Kamu tetap dapat meninjau kepadatan teks dan ukuran huruf setiap slide di bawah."
      : "Tinjau ringkasan keterbacaan tiap slide sebelum melanjutkan ke tes mikrofon.");

  return (
    <header className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.15rem]">
          {heading}
        </h1>
        <DeckRelevanceBadge relevance={relevance} />
      </div>
      <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-[15px]">{description}</p>
    </header>
  );
}
