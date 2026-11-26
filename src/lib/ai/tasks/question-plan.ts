import "server-only";

import type { z } from "zod";

import { generateJson, type LlmMeta, type UsageRecorder } from "@/lib/ai/llm";
import { renderPrompt } from "@/lib/ai/prompts";
import { challengePlanSchema, questionPlanSchema, type QuestionPlanOutput } from "@/lib/ai/schemas";
import { formatDeck, formatTranscript, type DeckSlide, type SessionModules } from "@/lib/ai/tasks/context";
import { spokenNumbers } from "@/lib/analysis/numbers";
import type { Segment, SlideEvent } from "@/lib/analysis/speech-metrics";
import { AppError } from "@/lib/errors";

// Prompt meminta maksimal 35 kata; sedikit kelonggaran sebelum dianggap pelanggaran.
const MAX_QUESTION_WORDS = 45;
// Bilangan kecil (nomor slide, "tiga alasan") tidak diperiksa asalnya.
const SMALL_NUMBER = 40;

type RawQuestion = QuestionPlanOutput["questions"][number];

export type PlannedQuestion = RawQuestion & { is_challenge: boolean };

export type QuestionFinding = {
  slide_no: number;
  text: string;
  mustAsk: boolean;
  /** Angka yang diucapkan berbeda dari slide; cukup dikonfirmasi, bukan bahan sanggahan. */
  confirm?: string;
};

export type QuestionPlanResult = {
  questions: PlannedQuestion[];
  meta: LlmMeta & { injection_detected: boolean; unmet: number };
};

const numericValue = (value: string) => Number(value.replace("%", ""));

export async function runQuestionPlan(input: {
  modules: SessionModules;
  slides: DeckSlide[];
  segments: Segment[];
  events: SlideEvent[];
  findings: QuestionFinding[];
  targetCount: number;
  record: UsageRecorder;
}): Promise<QuestionPlanResult> {
  const { modules, slides, segments, events, findings, targetCount, record } = input;
  const challengeCount = modules.role.gives_critique ? 1 : 0;
  const mainCount = targetCount - challengeCount;
  const slideNos = new Set(slides.map((slide) => slide.slide_no));
  const mustAsk = new Set(findings.filter((item) => item.mustAsk).map((item) => item.slide_no));

  const source = [...slides.map((s) => `${s.title ?? ""} ${s.text}`), ...segments.map((s) => s.text)].join("\n");
  const known = new Set(spokenNumbers(source).map(numericValue));
  const grounded = (question: RawQuestion) =>
    spokenNumbers(question.question_text).every((value) => {
      const number = numericValue(value);
      return known.has(number) || (!value.endsWith("%") && number <= SMALL_NUMBER);
    });
  const everything = (value: QuestionPlanOutput) =>
    value.challenge_question ? [...value.questions, value.challenge_question] : value.questions;

  const prompt = renderPrompt("question-plan", modules, {
    pairing_guidance: modules.event.role_guidance[modules.role.id] ?? "",
    theme_work_types: modules.theme.work_types.map((w) => `- ${w.type}: ${w.probe.join("; ")}`).join("\n"),
    main_count: mainCount,
    challenge_count: challengeCount,
    deck: formatDeck(slides),
    transcript: formatTranscript(segments, events),
    findings: findings.length ? findings.map((item) => `- ${item.text}`).join("\n") : "tidak ada",
  });

  const mockQuestion = (index: number) => ({
    question_text: `Apa alasan utama di balik bagian ke-${index + 1} presentasi Anda?`,
    slide_nos: [mustAsk.values().next().value ?? slides[0].slide_no],
    from_finding: mustAsk.size > 0 && index === 0,
    intent: "Tiruan",
  });
  const schema: z.ZodType<QuestionPlanOutput> = challengeCount ? challengePlanSchema : questionPlanSchema;

  const { data, meta, problems } = await generateJson({
    prompt,
    schema,
    record,
    mock: () => ({
      questions: Array.from({ length: mainCount }, (_, index) => mockQuestion(index)),
      ...(challengeCount ? { challenge_question: mockQuestion(mainCount) } : {}),
      injection_detected: false,
    }),
    check: (value) => {
      const found: string[] = [];
      const all = everything(value);
      if (value.questions.length !== mainCount) found.push(`questions harus berisi tepat ${mainCount} pertanyaan`);
      if (all.some((q) => !q.slide_nos.length || q.slide_nos.some((n) => !slideNos.has(n)))) {
        found.push("slide_nos wajib berisi nomor slide yang ada di deck");
      }
      if (all.some((q) => q.question_text.split(/\s+/).length > MAX_QUESTION_WORDS)) {
        found.push("setiap pertanyaan maksimal 35 kata");
      }
      if (!all.every(grounded)) found.push("hanya boleh memakai angka yang ada di deck atau transkrip");
      if (mustAsk.size && !all.some((q) => q.from_finding && q.slide_nos.some((n) => mustAsk.has(n)))) {
        found.push("minimal satu pertanyaan harus berasal dari temuan, dengan from_finding true dan slide temuannya");
      }
      const asked = value.challenge_question ? spokenNumbers(value.challenge_question.question_text) : [];
      if (findings.some((item) => item.confirm && asked.includes(item.confirm))) {
        found.push("challenge_question tidak boleh sekadar konfirmasi angka berbeda; pindahkan ke questions");
      }
      return found;
    },
  });

  // Pelanggaran yang berbahaya (angka karangan, slide tidak ada) tidak pernah diloloskan.
  const usable = (q: RawQuestion, challenge: boolean): PlannedQuestion[] => {
    const cleaned = {
      ...q,
      slide_nos: q.slide_nos.filter((n) => slideNos.has(n)),
      question_text: q.question_text.trim(),
      is_challenge: challenge,
    };
    const ok = cleaned.slide_nos.length > 0 && cleaned.question_text && cleaned.question_text.length <= 1000;
    return ok && grounded(cleaned) ? [cleaned] : [];
  };
  const challenge = challengeCount && data.challenge_question ? usable(data.challenge_question, true) : [];
  const main = data.questions.flatMap((q) => usable(q, false)).slice(0, targetCount - challenge.length);
  // Sanggahan ditanyakan paling akhir.
  const questions = [...main, ...challenge];
  if (questions.length < targetCount || challenge.length !== challengeCount) {
    throw new AppError("UPSTREAM_FAILED", "Pertanyaan belum bisa disusun. Coba analisis lagi.");
  }

  return {
    questions,
    meta: {
      ...meta,
      injection_detected: data.injection_detected || Boolean(prompt.injectionSuspected),
      unmet: problems.length,
    },
  };
}
