// Memuat dan memvalidasi modul-penilaian/. Data yang salah membuat build gagal, bukan skor yang salah.
import { z } from "zod";

import fillerWords from "../../modul-penilaian/daftar-kata-penambal.json";
import eventTypes from "../../modul-penilaian/jenis-acara.json";
import dosen from "../../modul-penilaian/role-penguji/dosen.json";
import juri from "../../modul-penilaian/role-penguji/juri.json";
import profesional from "../../modul-penilaian/role-penguji/profesional.json";
import temanSebaya from "../../modul-penilaian/role-penguji/teman_sebaya.json";
import rubric from "../../modul-penilaian/rubrik-dan-bobot.json";
import ekonomi from "../../modul-penilaian/tema-bidang-ilmu/ekonomi.json";
import kesehatan from "../../modul-penilaian/tema-bidang-ilmu/kesehatan.json";
import lainnya from "../../modul-penilaian/tema-bidang-ilmu/lainnya.json";
import pendidikan from "../../modul-penilaian/tema-bidang-ilmu/pendidikan.json";
import sosial from "../../modul-penilaian/tema-bidang-ilmu/sosial.json";
import teknik from "../../modul-penilaian/tema-bidang-ilmu/teknik.json";

export const EVENT_TYPE_IDS = ["seminar_proposal", "sidang", "proyek", "lomba", "kelas", "lainnya"] as const;
export const ROLE_IDS = ["dosen", "juri", "profesional", "teman_sebaya"] as const;
export const THEME_IDS = ["pendidikan", "sosial", "ekonomi", "teknik", "kesehatan", "lainnya"] as const;
export const GROUP_IDS = ["tanya_jawab", "penyampaian", "slide"] as const;

const text = z.string().min(1);
const ratio = z.number().min(0).max(1);
const threshold = { metric: text, full: z.number(), zero: z.number() };

const scoringSchema = z.discriminatedUnion("method", [
  z.strictObject({ method: z.literal("linear"), ...threshold }),
  z.strictObject({
    method: z.literal("linear_per_slide"),
    metrics: z.array(z.strictObject({ ...threshold, higher_is_better: z.boolean().optional() })).min(1),
    flag_at: ratio.optional(),
  }),
  z.strictObject({
    method: z.literal("checklist_ratio"),
    items: z.array(text).optional(),
    negative_items: z.array(text).optional(),
    sources: z.array(text).optional(),
    evidence_required_when: z.record(text, z.boolean()),
  }),
  z.strictObject({ method: z.literal("penalty_per_item"), source: text, penalty: z.number().positive() }),
]);

const eventWeightSchema = z.object({
  tanya_jawab: ratio,
  penyampaian: ratio,
  slide: ratio,
  basis: z.enum(["rubrik", "penalaran"]),
  source: text,
});

const rubricSchema = z.object({
  version: text,
  pdf_font_normalization_height_pt: z.number().positive(),
  info_metrics: z.array(text),
  no_substance_failed_items: z.array(text).min(1),
  groups: z.array(z.object({ id: z.enum(GROUP_IDS), label: text })),
  aspects: z.array(
    z.object({
      id: text,
      label: text,
      group: z.enum(GROUP_IDS),
      weight_in_group: ratio,
      measured_by: text,
      is_estimate: z.boolean(),
      scoring: scoringSchema,
    }),
  ),
  weights_by_event: z.record(z.enum(EVENT_TYPE_IDS), eventWeightSchema),
});

const list = z.array(text).min(1);

const eventTypeSchema = z.object({
  id: z.enum(EVENT_TYPE_IDS),
  label: text,
  allowed_roles: z.array(z.enum(ROLE_IDS)).min(1),
  stage: text,
  expected_sections: z.array(z.object({ id: text, label: text, counts_as: text })).min(1),
  examine: list,
  do_not_demand: list,
  evidence_note: text,
  role_guidance: z.partialRecord(z.enum(ROLE_IDS), text),
});

const roleSchema = z.object({
  id: z.enum(ROLE_IDS),
  label: text,
  description: text,
  persona: text,
  address: text,
  language_standard: text,
  reports_informal_words: z.boolean(),
  tone: list,
  question_focus: list,
  question_styles: list,
  avoid: list,
  example_questions: list,
  bad_examples: list,
  challenge_style: text.nullable(),
  qa_question_target: z.number().int().min(3).max(4),
  followup_policy: text,
  followup_style: text,
  evidence_definition: text,
  gives_critique: z.boolean(),
});

const themeSchema = z.object({
  id: z.enum(THEME_IDS),
  label: text,
  status: z.enum(["aktif", "beta"]),
  description: text,
  key_terms: z.array(text),
  accepted_foreign_terms: z.array(text),
  evidence_standards: list,
  common_examiner_concerns: list,
  work_types: z.array(z.object({ type: text, probe: list })).min(1),
  term_pitfalls: z.array(text),
  guardrails: list,
});

const contentSchema = z.object({
  rubric: rubricSchema,
  eventTypes: z.array(eventTypeSchema),
  roles: z.array(roleSchema),
  themes: z.array(themeSchema),
  fillerWords: z.object({ version: text, single: z.array(text), phrases: z.array(text) }),
});

export type Content = z.infer<typeof contentSchema>;

const sumsToOne = (values: number[]) => Math.abs(values.reduce((a, b) => a + b, 0) - 1) < 1e-9;

function sameIds(actual: string[], expected: readonly string[]): boolean {
  return actual.length === expected.length && expected.every((id) => actual.includes(id));
}

export function buildContent(raw: unknown): Content {
  const content = contentSchema.parse(raw);
  const { rubric: r } = content;
  const problems: string[] = [];

  if (!sameIds(content.eventTypes.map((e) => e.id), EVENT_TYPE_IDS)) problems.push("daftar jenis acara tidak lengkap");
  if (!sameIds(content.roles.map((x) => x.id), ROLE_IDS)) problems.push("daftar role tidak lengkap");
  if (!sameIds(content.themes.map((t) => t.id), THEME_IDS)) problems.push("daftar tema tidak lengkap");
  if (new Set(r.aspects.map((a) => a.id)).size !== r.aspects.length) problems.push("id aspek ganda");

  // Setiap pasangan acara dan role yang bisa dipilih harus punya arahan sendiri.
  for (const eventType of content.eventTypes) {
    for (const role of eventType.allowed_roles) {
      if (!eventType.role_guidance[role]) problems.push(`arahan ${role} untuk ${eventType.id} belum ada`);
    }
    if (new Set(eventType.expected_sections.map((s) => s.id)).size !== eventType.expected_sections.length) {
      problems.push(`id bagian ganda pada ${eventType.id}`);
    }
  }
  for (const role of content.roles) {
    if (role.gives_critique && !role.challenge_style) problems.push(`cara sanggahan ${role.id} belum ada`);
  }

  for (const group of GROUP_IDS) {
    const weights = r.aspects.filter((a) => a.group === group).map((a) => a.weight_in_group);
    if (!sumsToOne(weights)) problems.push(`bobot aspek kelompok ${group} tidak berjumlah 1`);
  }

  for (const eventType of EVENT_TYPE_IDS) {
    const weights = r.weights_by_event[eventType];
    if (!sumsToOne(GROUP_IDS.map((group) => weights[group]))) {
      problems.push(`bobot jenis acara ${eventType} tidak berjumlah 1`);
    }
  }

  if (problems.length > 0) throw new Error(`modul-penilaian tidak valid: ${problems.join("; ")}`);
  return content;
}

export const rawContent = {
  rubric,
  eventTypes: eventTypes.event_types,
  roles: [dosen, juri, profesional, temanSebaya],
  themes: [pendidikan, sosial, ekonomi, teknik, kesehatan, lainnya],
  fillerWords,
};

export const content = buildContent(rawContent);

export function readabilityThresholds(): { maxWords: number; minFontPt: number } {
  const scoring = content.rubric.aspects.find((aspect) => aspect.id === "keterbacaan_slide")?.scoring;
  const full = (name: string) =>
    scoring?.method === "linear_per_slide" ? scoring.metrics.find((m) => m.metric === name)?.full : undefined;
  const maxWords = full("word_count");
  const minFontPt = full("min_font_size_pt");

  if (maxWords === undefined || minFontPt === undefined) {
    throw new Error("modul-penilaian tidak valid: ambang keterbacaan_slide tidak ditemukan");
  }
  return { maxWords, minFontPt };
}

// Hanya field yang aman untuk dikirim ke browser (persona dan bobot tidak ikut).
export function publicModules() {
  return {
    content_version: content.rubric.version,
    event_types: content.eventTypes.map(({ id, label, allowed_roles }) => ({ id, label, allowed_roles })),
    roles: content.roles.map(({ id, label, description }) => ({ id, label, description })),
    themes: content.themes.map(({ id, label, status }) => ({ id, label, status })),
  };
}
