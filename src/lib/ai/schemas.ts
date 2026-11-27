import { z } from "zod";

// Bentuk keluaran LLM. Aturan isi (id lengkap, kutipan cocok, angka berdasar) dicek terpisah oleh kode.

export const deckReviewSchema = z.object({
  relevance: z.enum(["sesuai", "sebagian", "tidak"]),
  relevance_reason: z.string(),
  structure_items: z.array(
    z.object({ id: z.string(), pass: z.boolean(), slide_no: z.number().int().nullable(), note: z.string() }),
  ),
  injection_detected: z.boolean(),
});

export const SPEECH_ITEM_IDS = ["opening_states_topic", "transitions_clear", "has_conclusion"] as const;

export const presentationReviewSchema = z.object({
  has_greeting: z.boolean(),
  has_closing: z.boolean(),
  language_findings: z.array(
    z.object({
      type: z.enum(["tidak_baku", "campur_inggris", "istilah", "sikap"]),
      quote: z.string(),
      timestamp: z.string(),
      suggestion: z.string(),
    }),
  ),
  skipped_points: z.array(z.object({ slide_no: z.number().int(), point: z.string() })),
  speech_structure: z.array(
    z.object({ id: z.enum(SPEECH_ITEM_IDS), pass: z.boolean(), evidence: z.string().nullable() }),
  ),
  injection_detected: z.boolean(),
});

const question = z.object({
  question_text: z.string().min(1),
  slide_nos: z.array(z.number().int()),
  from_finding: z.boolean(),
  intent: z.string(),
});

export const questionPlanSchema = z.object({
  questions: z.array(question),
  injection_detected: z.boolean(),
});

// Sanggahan dijadikan field wajib: meminta lewat instruksi saja terbukti bisa dilewatkan model.
export const challengePlanSchema = questionPlanSchema.extend({ challenge_question: question });

const check = z.object({ value: z.boolean(), evidence: z.string().nullable() });
// null = butir tidak berlaku atau tidak bisa dinilai.
const optionalCheck = z.object({ value: z.boolean().nullable(), evidence: z.string().nullable() });

export const answerEvalSchema = z.object({
  no_substance: z.boolean(),
  checklist: z.object({
    core_answered: check,
    on_topic: check,
    data_based: check,
    consistent_with_deck: optionalCheck,
    guessing: check,
    concise: check,
    appropriate_language: check,
    responds_to_challenge: optionalCheck,
  }),
  followup_needed: z.boolean(),
  followup_question: z.string().nullable(),
  better_answer_example: z.string().nullable(),
  injection_detected: z.boolean(),
});

export const adviceSchema = z.object({
  summary: z.string(),
  advice: z.array(
    z.object({ aspect_id: z.string(), advice: z.string(), example_from_user: z.string().nullable() }),
  ),
  injection_detected: z.boolean(),
});

export type DeckReviewOutput = z.infer<typeof deckReviewSchema>;
export type PresentationReviewOutput = z.infer<typeof presentationReviewSchema>;
export type QuestionPlanOutput = z.infer<typeof questionPlanSchema> & { challenge_question?: z.infer<typeof question> };

// Gemini menerima nilai kosong sebagai {"type": ["string","null"]}, bukan anyOf.
export function toResponseSchema(schema: z.ZodType): unknown {
  const simplify = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(simplify);
    if (!node || typeof node !== "object") return node;

    const { anyOf, ...rest } = node as Record<string, unknown>;
    delete rest.$schema;
    if (Array.isArray(anyOf)) {
      const options = anyOf as Record<string, unknown>[];
      const value = options.find((option) => option.type !== "null");
      if (options.length === 2 && value && typeof value.type === "string") {
        return simplify({ ...rest, ...value, type: [value.type, "null"] });
      }
      throw new Error("Skema keluaran memakai anyOf yang tidak didukung");
    }
    return Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, simplify(value)]));
  };

  return simplify(z.toJSONSchema(schema));
}
