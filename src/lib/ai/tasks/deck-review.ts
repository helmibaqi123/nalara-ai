import "server-only";

import { generateJson, type LlmMeta, type UsageRecorder } from "@/lib/ai/llm";
import { renderPrompt } from "@/lib/ai/prompts";
import { deckReviewSchema, type DeckReviewOutput } from "@/lib/ai/schemas";
import { formatDeck, type DeckSlide, type SessionModules } from "@/lib/ai/tasks/context";
import { AppError } from "@/lib/errors";

export const ORDER_ITEM = "sections_ordered";

export type StructureResult = {
  id: string;
  label: string;
  pass: boolean;
  slide_no: number | null;
  note: string;
  /** false = klaim "ada" tanpa slide yang sah; diabaikan saat menghitung skor. */
  valid: boolean;
};

export type DeckReviewResult = {
  relevance: DeckReviewOutput["relevance"];
  relevance_reason: string;
  structure_items: StructureResult[];
  meta: LlmMeta & { injection_detected: boolean };
};

export function expectedItems(event: SessionModules["event"]) {
  return [
    ...event.expected_sections.map((section) => ({
      id: `section:${section.id}`,
      label: section.label,
      description: `${section.label}: ${section.counts_as}`,
    })),
    { id: ORDER_ITEM, label: "Urutan bagian", description: "Urutan bagian yang ada masuk akal" },
  ];
}

export async function runDeckReview(input: {
  modules: SessionModules;
  slides: DeckSlide[];
  record: UsageRecorder;
}): Promise<DeckReviewResult> {
  const { modules, slides, record } = input;
  const expected = expectedItems(modules.event);
  const slideNos = new Set(slides.map((slide) => slide.slide_no));
  const realSlide = (value: number | null) => value !== null && slideNos.has(value);

  const prompt = renderPrompt("deck-review", modules, {
    structure_item_list: expected.map((item) => `- ${item.id} — ${item.description}`).join("\n"),
    deck: formatDeck(slides),
  });

  const { data, meta } = await generateJson({
    prompt,
    schema: deckReviewSchema,
    record,
    mock: () => ({
      relevance: "sesuai" as const,
      relevance_reason: "Isi deck kamu berkaitan dengan tema.",
      structure_items: expected.map((item) => ({
        id: item.id,
        pass: true,
        slide_no: item.id === ORDER_ITEM ? null : slides[0].slide_no,
        note: "Tiruan",
      })),
      injection_detected: false,
    }),
    check: (value) => {
      const problems: string[] = [];
      const ids = value.structure_items.map((item) => item.id);
      if (ids.length !== expected.length || !expected.every((item) => ids.includes(item.id))) {
        problems.push(`structure_items harus berisi tepat id: ${expected.map((item) => item.id).join(", ")}`);
      }
      const unsupported = value.structure_items.some(
        (item) => item.id !== ORDER_ITEM && item.pass && !realSlide(item.slide_no),
      );
      if (unsupported) problems.push("setiap bagian dengan pass true wajib punya slide_no yang ada di deck");
      return problems;
    },
  });

  const structure = expected.flatMap((item) => {
    const found = data.structure_items.find((entry) => entry.id === item.id);
    if (!found) return [];
    const isSection = item.id !== ORDER_ITEM;
    const slideNo = isSection && found.pass && realSlide(found.slide_no) ? found.slide_no : null;
    return [
      {
        id: item.id,
        label: item.label,
        pass: found.pass,
        slide_no: slideNo,
        note: found.note.slice(0, 200),
        valid: !(isSection && found.pass && slideNo === null),
      },
    ];
  });
  if (structure.length === 0) throw new AppError("UPSTREAM_FAILED", "Penilaian susunan deck gagal.");

  return {
    relevance: data.relevance,
    relevance_reason: data.relevance_reason.slice(0, 400),
    structure_items: structure,
    meta: { ...meta, injection_detected: data.injection_detected || Boolean(prompt.injectionSuspected) },
  };
}
