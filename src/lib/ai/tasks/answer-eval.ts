import "server-only";

import { verifyEvidence } from "@/lib/ai/evidence";
import { generateJson, type LlmMeta, type UsageRecorder } from "@/lib/ai/llm";
import { renderPrompt } from "@/lib/ai/prompts";
import { answerEvalSchema } from "@/lib/ai/schemas";
import { formatDeck, formatTranscript, type DeckSlide, type SessionModules } from "@/lib/ai/tasks/context";
import { spokenNumbers } from "@/lib/analysis/numbers";
import type { AnswerEvaluation, CheckResult } from "@/lib/analysis/scoring";
import { slideAt, type Segment, type SlideEvent } from "@/lib/analysis/speech-metrics";
import { content } from "@/lib/modules";

const MAX_FOLLOWUP_WORDS = 40;
const SMALL_NUMBER = 40;

// Nilai yang wajib berkutipan, dibaca dari rubrik agar tidak ditulis dua kali.
function requiredEvidence(): Record<string, boolean> {
  return Object.assign(
    {},
    ...content.rubric.aspects.map((aspect) =>
      aspect.scoring.method === "checklist_ratio" && aspect.scoring.items ? aspect.scoring.evidence_required_when : {},
    ),
  );
}

const numbers = (text: string) => spokenNumbers(text).map((value) => Number(value.replace("%", "")));

// Bagian kata isi contoh jawaban yang harus berasal dari ucapan mahasiswa sendiri.
const MIN_OWN_WORDS = 0.6;
const COMMON_WORDS = new Set(
  ("yang untuk dengan kami saya kita dan atau tetapi namun itu ini pada dari karena adalah akan telah sudah belum " +
    "kepada sebagai dalam agar supaya juga tersebut bahwa sehingga lalu jadi bisa dapat tidak").split(" "),
);
const contentWords = (text: string) =>
  text.toLowerCase().split(/[^\p{L}]+/u).filter((word) => word.length >= 4 && !COMMON_WORDS.has(word));

// Menolak "contoh jawaban" yang memasukkan isi baru: mahasiswa tidak boleh didorong mengklaim hal yang tidak dilakukan.
export function usesOwnWords(example: string, answer: string): boolean {
  const own = contentWords(answer);
  const wanted = contentWords(example);
  if (wanted.length === 0) return false;
  const found = wanted.filter((word) =>
    own.some((other) => other.slice(0, 5) === word.slice(0, 5) || other.includes(word) || word.includes(other)),
  );
  return found.length / wanted.length >= MIN_OWN_WORDS;
}

export async function runAnswerEval(input: {
  modules: SessionModules;
  question: { text: string; is_challenge: boolean; slide_nos: number[] };
  previous: { question: string; answer: string } | null;
  slides: DeckSlide[];
  segments: Segment[];
  events: SlideEvent[];
  answer: string;
  record: UsageRecorder;
}): Promise<{ evaluation: AnswerEvaluation; meta: LlmMeta & { injection_detected: boolean } }> {
  const { modules, question, previous, slides, segments, events, answer, record } = input;
  const required = requiredEvidence();
  const lines = [{ text: answer, start_ms: 0 }];
  const basis = slides.filter((slide) => question.slide_nos.includes(slide.slide_no));
  const excerpt = segments.filter((segment) =>
    question.slide_nos.includes(slideAt(events, (segment.start_ms + segment.end_ms) / 2)),
  );

  const known = new Set(numbers([question.text, answer, ...basis.map((slide) => slide.text)].join("\n")));
  const groundedIn = (text: string, source: Set<number>) =>
    numbers(text).every((value) => source.has(value) || value <= SMALL_NUMBER);
  const goodFollowup = (text: string) =>
    text.trim().length > 0 && text.split(/\s+/).length <= MAX_FOLLOWUP_WORDS && groundedIn(text, known);

  const prompt = renderPrompt("answer-eval", modules, {
    pairing_guidance: modules.event.role_guidance[modules.role.id] ?? "",
    question_kind: question.is_challenge ? "sanggahan" : "biasa",
    question_text: question.text,
    previous_exchange: previous ? `Pertanyaan: ${previous.question}\nJawaban: ${previous.answer}` : "-",
    basis_slides: basis.length ? formatDeck(basis) : "-",
    presentation_excerpt: excerpt.length ? formatTranscript(excerpt, events) : "-",
    answer,
  });

  const { data, meta } = await generateJson({
    prompt,
    schema: answerEvalSchema,
    record,
    mock: () => {
      const yes = { value: true, evidence: answer.split(/\s+/).slice(0, 4).join(" ") };
      const no = { value: false, evidence: null };
      return {
        no_substance: false,
        checklist: {
          core_answered: yes,
          on_topic: yes,
          data_based: no,
          consistent_with_deck: { value: true, evidence: null },
          guessing: no,
          concise: yes,
          appropriate_language: { value: true, evidence: null },
          responds_to_challenge: { value: question.is_challenge ? true : null, evidence: question.is_challenge ? yes.evidence : null },
        },
        followup_needed: false,
        followup_question: null,
        better_answer_example: null,
        injection_detected: false,
      };
    },
    check: (value) => {
      const problems: string[] = [];
      const missing = Object.entries(value.checklist).filter(
        ([name, item]) => item.value === required[name] && !verifyEvidence(item.evidence ?? "", lines),
      );
      if (missing.length) {
        problems.push(`evidence untuk ${missing.map(([name]) => name).join(", ")} wajib disalin persis dari <jawaban>`);
      }
      if (value.followup_needed && !(value.followup_question && goodFollowup(value.followup_question))) {
        problems.push("followup_question wajib diisi, maksimal 30 kata, tanpa angka yang tidak ada di data");
      }
      return problems;
    },
  });

  const items: Record<string, CheckResult> = {};
  for (const [name, item] of Object.entries(data.checklist)) {
    // Butir sanggahan hanya berlaku untuk pertanyaan sanggahan.
    const value = name === "responds_to_challenge" && !question.is_challenge ? null : item.value;
    const found = item.evidence ? verifyEvidence(item.evidence, lines) : null;
    items[name] = { value, evidence: found?.text ?? null, valid: value === null || value !== required[name] || Boolean(found) };
  }

  const followup = data.followup_question?.trim() ?? "";
  const example = data.better_answer_example?.trim() ?? "";
  const answeredWithSubstance =
    !data.no_substance && items.core_answered.value === true && items.core_answered.valid && items.guessing.value !== true;
  const usableExample =
    answeredWithSubstance && example && groundedIn(example, new Set(numbers(answer))) && usesOwnWords(example, answer);
  return {
    evaluation: {
      no_substance: data.no_substance,
      items,
      followup_needed: data.followup_needed && goodFollowup(followup),
      followup_question: data.followup_needed && goodFollowup(followup) ? followup : null,
      // Hanya penyusunan ulang jawaban yang memang menjawab, tanpa angka atau isi baru.
      better_answer_example: usableExample ? example.slice(0, 600) : null,
    },
    meta: { ...meta, injection_detected: data.injection_detected || Boolean(prompt.injectionSuspected) },
  };
}
