import { describe, expect, it } from "vitest";

import { computeScores, linear, type AnswerEvaluation, type ScoringInput } from "@/lib/analysis/scoring";
import { content } from "@/lib/modules";

const yes = { value: true, evidence: "x", valid: true };
const no = { value: false, evidence: null, valid: true };
const good = (): AnswerEvaluation => ({
  no_substance: false,
  items: {
    core_answered: yes,
    on_topic: yes,
    data_based: yes,
    consistent_with_deck: yes,
    guessing: no,
    concise: yes,
    appropriate_language: yes,
    responds_to_challenge: yes,
  },
  followup_needed: false,
  followup_question: null,
  better_answer_example: null,
});

const perfect = (): ScoringInput => ({
  rubric: content.rubric,
  eventTypeId: "sidang",
  slides: [{ slide_no: 1, word_count: 20, min_font_size_pt: 24 }],
  structureItems: [{ id: "section:hasil", pass: true }],
  speechStructure: [{ id: "has_conclusion", pass: true }],
  languageFindings: [],
  coverageFindings: [],
  metrics: {
    duration_deviation_ratio: 0.05,
    filler_per_min: 0,
    per_slide: [{ slide_no: 1, duration_ms: 1, word_count: 20, speech_from_slide_ratio: 0.2 }],
  },
  answers: [{ is_challenge: true, silence_before_ms: 2000, evaluation: good() }],
});

const score = (input: ScoringInput, id: string) => computeScores(input).aspects.find((a) => a.aspect_id === id)!.score;

describe("skor", () => {
  it("menurun merata di antara dua ambang", () => {
    expect(linear(40, 40, 90)).toBe(100);
    expect(linear(65, 40, 90)).toBe(50);
    expect(linear(95, 40, 90)).toBe(0);
    expect(linear(14, 18, 10, true)).toBe(50);
  });

  it("memberi 100 untuk sesi tanpa kekurangan, dengan total bobot 1", () => {
    const { aspects, total } = computeScores(perfect());
    expect(total).toBe(100);
    expect(aspects).toHaveLength(11);
    expect(aspects.reduce((sum, a) => sum + a.weight, 0)).toBeCloseTo(1, 3);
  });

  it("menghasilkan angka yang sama untuk input yang sama (AC-17)", () => {
    expect(computeScores(perfect())).toEqual(computeScores(perfect()));
  });

  it("tetap menghitung butir 'tidak ada' tanpa kutipan, tetapi mengabaikan klaim tanpa bukti sah", () => {
    const input = perfect();
    input.answers[0].evaluation!.items.data_based = no;
    expect(score(input, "ketepatan_jawaban")).toBeCloseTo(66.67, 2);

    input.answers[0].evaluation!.items.data_based = { value: true, evidence: null, valid: false };
    expect(score(input, "ketepatan_jawaban")).toBe(100);
  });

  it("menghitung 'menebak' terbalik", () => {
    const input = perfect();
    input.answers[0].evaluation!.items.guessing = yes;
    expect(score(input, "penguasaan_materi")).toBe(50);
  });

  it("menilai jawaban tanpa isi sebagai tidak terpenuhi, kecuali kesopanan", () => {
    const input = perfect();
    input.answers = [
      { is_challenge: false, silence_before_ms: 2000, evaluation: { ...good(), no_substance: true } },
    ];
    expect(score(input, "ketepatan_jawaban")).toBe(0);
    expect(score(input, "penguasaan_materi")).toBe(0);
    // concise gagal, kesopanan tetap terpenuhi, sanggahan tidak berlaku.
    expect(score(input, "cara_menjawab")).toBe(50);
  });

  it("mengurangi per temuan dan menghitung jeda rata-rata", () => {
    const input = perfect();
    input.languageFindings = [{}, {}];
    input.coverageFindings = Array(12).fill({});
    input.answers.push({ is_challenge: false, silence_before_ms: 15_000, evaluation: good() });
    expect(score(input, "bahasa_sikap")).toBe(88);
    expect(score(input, "cakupan_materi")).toBe(0);
    expect(score(input, "kesigapan")).toBe(50);
  });

  it("membagi ulang bobot aspek yang tidak terukur (AC-19)", () => {
    const input = perfect();
    input.languageFindings = null;
    input.metrics = null;
    input.slides = [{ slide_no: 1, word_count: 90, min_font_size_pt: 10 }];
    const { aspects, total } = computeScores(input);

    for (const id of ["bahasa_sikap", "waktu_proporsi", "kata_penambal", "terpaku_slide"]) {
      expect(aspects.find((a) => a.aspect_id === id)).toMatchObject({ score: null, weight: 0 });
    }
    expect(aspects.reduce((sum, a) => sum + a.weight, 0)).toBeCloseTo(1, 3);
    // Hanya slide yang bernilai 0 (bobot 10%); aspek tak terukur tidak dianggap 0.
    const slideWeight = aspects.find((a) => a.aspect_id === "keterbacaan_slide")!.weight;
    expect(total).toBeCloseTo(100 * (1 - slideWeight), 1);
  });

  it("mengikuti bobot jenis acara", () => {
    const weight = (eventTypeId: ScoringInput["eventTypeId"]) =>
      computeScores({ ...perfect(), eventTypeId }).aspects.find((a) => a.aspect_id === "ketepatan_jawaban")!.weight;
    expect(weight("sidang")).toBeCloseTo(0.6 * 0.35, 4);
    expect(weight("kelas")).toBeCloseTo(0.2 * 0.35, 4);
  });
});
