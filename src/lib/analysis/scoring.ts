// Menghitung skor 11 aspek dan skor total sesuai modul-penilaian/rubrik-dan-bobot.json.
// Fungsi murni: input yang sama selalu menghasilkan skor yang sama (AC-17).
import type { SpeechMetrics } from "@/lib/analysis/speech-metrics";
import type { Content, EVENT_TYPE_IDS, GROUP_IDS } from "@/lib/modules";

export type Rubric = Content["rubric"];
export type EventTypeId = (typeof EVENT_TYPE_IDS)[number];
export type GroupId = (typeof GROUP_IDS)[number];

export type CheckResult = { value: boolean | null; evidence: string | null; valid: boolean };

export type AnswerEvaluation = {
  no_substance: boolean;
  items: Partial<Record<string, CheckResult>>;
  followup_needed: boolean;
  followup_question: string | null;
  better_answer_example: string | null;
};

export type ScoredAnswer = {
  is_challenge: boolean;
  silence_before_ms: number | null;
  /** null = penilaian jawaban ini gagal; tidak ikut dihitung. */
  evaluation: AnswerEvaluation | null;
};

export type ScoringInput = {
  rubric: Rubric;
  eventTypeId: EventTypeId;
  slides: { slide_no: number; word_count: number; min_font_size_pt: number | null }[];
  structureItems: { id: string; pass: boolean; valid?: boolean }[] | null;
  speechStructure: { id: string; pass: boolean; valid?: boolean }[] | null;
  languageFindings: unknown[] | null;
  coverageFindings: unknown[] | null;
  metrics: Pick<SpeechMetrics, "duration_deviation_ratio" | "filler_per_min" | "per_slide"> | null;
  answers: ScoredAnswer[];
};

export type AspectResult = {
  aspect_id: string;
  label: string;
  group: GroupId;
  /** null = tidak bisa diukur. */
  score: number | null;
  /** Bobot setelah dibagi ulang; 0 untuk aspek yang tidak terukur. Jumlahnya 1. */
  weight: number;
  is_estimate: boolean;
};

type Aspect = Rubric["aspects"][number];

const round = (value: number, digits: number) => Number(value.toFixed(digits));
const average = (values: number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

export function linear(value: number, full: number, zero: number, higherIsBetter = false): number {
  const best = higherIsBetter ? value >= full : value <= full;
  const worst = higherIsBetter ? value <= zero : value >= zero;
  if (best) return 100;
  if (worst) return 0;
  return (Math.abs(zero - value) / Math.abs(zero - full)) * 100;
}

const ratio = (results: boolean[]) => (results.length ? (results.filter(Boolean).length / results.length) * 100 : null);

// Butir ceklis tanya jawab, dikumpulkan dari semua jawaban.
function answerChecklist(
  items: string[],
  negative: Set<string>,
  answers: ScoredAnswer[],
  noSubstanceFailed: Set<string>,
): number | null {
  const results: boolean[] = [];
  for (const { evaluation, is_challenge } of answers) {
    if (!evaluation) continue;
    for (const item of items) {
      if (item === "responds_to_challenge" && !is_challenge) continue;
      // Jawaban tanpa isi: butir ini dianggap tidak terpenuhi, apa pun penilaian model.
      if (evaluation.no_substance && noSubstanceFailed.has(item)) {
        results.push(false);
        continue;
      }
      const check = evaluation.items[item];
      if (!check || check.value === null || !check.valid) continue;
      results.push(negative.has(item) ? !check.value : check.value);
    }
  }
  return ratio(results);
}

function aspectScore(aspect: Aspect, input: ScoringInput): number | null {
  const scoring = aspect.scoring;
  const metrics = input.metrics;

  if (scoring.method === "checklist_ratio") {
    if (scoring.items) {
      const noSubstance = new Set(input.rubric.no_substance_failed_items);
      return answerChecklist(scoring.items, new Set(scoring.negative_items ?? []), input.answers, noSubstance);
    }
    const entries = [...(input.structureItems ?? []), ...(input.speechStructure ?? [])];
    return ratio(entries.filter((entry) => entry.valid !== false).map((entry) => entry.pass));
  }

  if (scoring.method === "penalty_per_item") {
    const findings = scoring.source.endsWith("language_findings") ? input.languageFindings : input.coverageFindings;
    return findings ? Math.max(100 - scoring.penalty * findings.length, 0) : null;
  }

  if (scoring.method === "linear") {
    const { metric, full, zero } = scoring;
    if (metric === "silence_before_ms") {
      return average(
        input.answers.flatMap((a) => (a.silence_before_ms === null ? [] : [linear(a.silence_before_ms, full, zero)])),
      );
    }
    if (!metrics) return null;
    const value = metric === "filler_per_min" ? metrics.filler_per_min : metrics.duration_deviation_ratio;
    return linear(value, full, zero);
  }

  // linear_per_slide: skor tiap slide = rata-rata skor metrik yang tersedia.
  const valuesFor = (metric: string): (number | null)[] =>
    metric === "speech_from_slide_ratio"
      ? (metrics?.per_slide.map((slide) => slide.speech_from_slide_ratio) ?? [])
      : input.slides.map((slide) => (metric === "word_count" ? slide.word_count : slide.min_font_size_pt));

  const columns = scoring.metrics.map((m) => ({ ...m, values: valuesFor(m.metric) }));
  const count = Math.max(0, ...columns.map((column) => column.values.length));
  const perSlide = Array.from({ length: count }, (_, i) =>
    average(
      columns.flatMap((column) => {
        const value = column.values[i];
        return value === null || value === undefined
          ? []
          : [linear(value, column.full, column.zero, column.higher_is_better)];
      }),
    ),
  );
  return average(perSlide.filter((value): value is number => value !== null));
}

export function computeScores(input: ScoringInput): { aspects: AspectResult[]; total: number | null } {
  const groupWeights = input.rubric.weights_by_event[input.eventTypeId];
  const raw = input.rubric.aspects.map((aspect) => ({
    aspect,
    score: aspectScore(aspect, input),
    weight: groupWeights[aspect.group] * aspect.weight_in_group,
  }));

  // Bobot aspek yang tidak terukur dibagi ulang ke aspek lain secara sebanding (AC-19).
  const measured = raw.reduce((sum, item) => sum + (item.score === null ? 0 : item.weight), 0);
  const aspects = raw.map(({ aspect, score, weight }) => ({
    aspect_id: aspect.id,
    label: aspect.label,
    group: aspect.group,
    score: score === null ? null : round(score, 2),
    weight: score === null || measured === 0 ? 0 : round(weight / measured, 4),
    is_estimate: aspect.is_estimate,
  }));
  const total =
    measured === 0
      ? null
      : round(raw.reduce((sum, item) => sum + (item.score ?? 0) * (item.score === null ? 0 : item.weight), 0) / measured, 2);

  return { aspects, total };
}
