import "server-only";

import { verifyEvidence, type EvidenceLine } from "@/lib/ai/evidence";
import { generateJson, type LlmMeta, type UsageRecorder } from "@/lib/ai/llm";
import { renderPrompt } from "@/lib/ai/prompts";
import { presentationReviewSchema, SPEECH_ITEM_IDS, type PresentationReviewOutput } from "@/lib/ai/schemas";
import { formatDeck, formatTranscript, type DeckSlide, type SessionModules } from "@/lib/ai/tasks/context";
import type { Segment, SlideEvent } from "@/lib/analysis/speech-metrics";

const MAX_LANGUAGE_FINDINGS = 8;
const MAX_SKIPPED_POINTS = 5;
// Butir alur yang klaim "ada"-nya wajib berkutipan (lihat evidence_required_when di rubrik).
const NEEDS_EVIDENCE = new Set<string>(["opening_states_topic", "has_conclusion"]);

export type LanguageFinding = {
  type: PresentationReviewOutput["language_findings"][number]["type"] | "sapaan";
  quote: string | null;
  at_ms: number | null;
  suggestion: string;
};
export type SkippedPoint = { slide_no: number; point: string };
export type SpeechItem = { id: string; pass: boolean; evidence: string | null; valid: boolean };

export type PresentationReviewResult = {
  language_findings: LanguageFinding[];
  skipped_points: SkippedPoint[];
  speech_structure: SpeechItem[];
  meta: LlmMeta & { injection_detected: boolean; dropped_quotes: number };
};

// Temuan salam dibuat kode karena ketiadaan salam tidak punya kutipan.
function greetingFindings(output: PresentationReviewOutput, casual: boolean): LanguageFinding[] {
  const finding = (suggestion: string): LanguageFinding => ({ type: "sapaan", quote: null, at_ms: null, suggestion });
  const findings: LanguageFinding[] = [];
  if (!output.has_greeting) {
    findings.push(finding(`Buka dengan salam, misalnya "${casual ? "Halo teman-teman" : "Selamat pagi, Bapak dan Ibu"}".`));
  }
  if (!output.has_closing) findings.push(finding('Tutup dengan jelas, misalnya "Sekian, terima kasih".'));
  return findings;
}

export async function runPresentationReview(input: {
  modules: SessionModules;
  slides: DeckSlide[];
  segments: Segment[];
  events: SlideEvent[];
  record: UsageRecorder;
}): Promise<PresentationReviewResult> {
  const { modules, slides, segments, events, record } = input;
  const lines: EvidenceLine[] = segments;
  const slideNos = new Set(slides.map((slide) => slide.slide_no));

  const prompt = renderPrompt("presentation-review", modules, {
    deck: formatDeck(slides),
    transcript: formatTranscript(segments, events),
  });

  const { data, meta } = await generateJson({
    prompt,
    schema: presentationReviewSchema,
    record,
    mock: () => ({
      has_greeting: true,
      has_closing: true,
      language_findings: [],
      skipped_points: [],
      speech_structure: SPEECH_ITEM_IDS.map((id) => ({ id, pass: false, evidence: null })),
      injection_detected: false,
    }),
    check: (value) => {
      const problems: string[] = [];
      const ids = new Set(value.speech_structure.map((item) => item.id));
      if (ids.size !== SPEECH_ITEM_IDS.length || value.speech_structure.length !== SPEECH_ITEM_IDS.length) {
        problems.push(`speech_structure harus berisi tepat: ${SPEECH_ITEM_IDS.join(", ")}`);
      }
      const invented =
        value.language_findings.some((item) => !verifyEvidence(item.quote, lines)) ||
        value.speech_structure.some(
          (item) => item.pass && NEEDS_EVIDENCE.has(item.id) && !verifyEvidence(item.evidence ?? "", lines),
        );
      if (invented) problems.push("ada kutipan yang tidak ada di transkrip; salin persis dari transkrip");
      return problems;
    },
  });

  const seen = new Set<string>();
  let dropped = 0;
  const language = data.language_findings.flatMap((item): LanguageFinding[] => {
    // Pada ragam semi-formal, kata cakapan bukan temuan, apa pun pendapat model.
    if (item.type === "tidak_baku" && !modules.role.reports_informal_words) return [];
    const found = verifyEvidence(item.quote, lines);
    if (!found) {
      dropped++;
      return [];
    }
    // Yang disimpan adalah ucapan di transkrip, bukan tulisan ulang model.
    const key = `${item.type}:${found.text.toLowerCase()}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ type: item.type, quote: found.text, at_ms: found.start_ms, suggestion: item.suggestion.slice(0, 200) }];
  });

  const structure = SPEECH_ITEM_IDS.flatMap((id): SpeechItem[] => {
    const item = data.speech_structure.find((entry) => entry.id === id);
    if (!item) return [];
    const found = item.evidence ? verifyEvidence(item.evidence, lines) : null;
    return [
      {
        id,
        pass: item.pass,
        evidence: found?.text ?? null,
        valid: !(item.pass && NEEDS_EVIDENCE.has(id) && !found),
      },
    ];
  });

  return {
    language_findings: [
      ...greetingFindings(data, modules.role.id === "teman_sebaya"),
      ...language.slice(0, MAX_LANGUAGE_FINDINGS),
    ],
    skipped_points: data.skipped_points
      .filter((item) => slideNos.has(item.slide_no) && item.point.trim())
      .slice(0, MAX_SKIPPED_POINTS)
      .map((item) => ({ slide_no: item.slide_no, point: item.point.slice(0, 200) })),
    speech_structure: structure,
    meta: {
      ...meta,
      injection_detected: data.injection_detected || Boolean(prompt.injectionSuspected),
      dropped_quotes: dropped,
    },
  };
}
