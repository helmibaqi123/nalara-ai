// Bukti yang ditampilkan di laporan untuk setiap aspek. Fungsi murni.
import type { Evidence } from "@/components/types";
import type { AnswerEvaluation, Rubric } from "@/lib/analysis/scoring";
import type { SpeechMetrics } from "@/lib/analysis/speech-metrics";

const MAX_EVIDENCE = 6;

export type EvidenceInput = {
  rubric: Rubric;
  targetSec: number;
  slides: { slide_no: number; word_count: number; min_font_size_pt: number | null }[];
  readability: { maxWords: number; minFontPt: number };
  structureItems: { id: string; label?: string; pass: boolean; slide_no?: number | null; valid?: boolean }[] | null;
  speechStructure: { id: string; pass: boolean; evidence: string | null; valid?: boolean }[] | null;
  languageFindings: { type: string; quote: string | null; at_ms: number | null; suggestion: string }[] | null;
  coverageFindings: { type: string; slide_no: number; text: string; at_ms: number | null }[] | null;
  metrics: SpeechMetrics | null;
  /** Hanya giliran yang sudah dijawab, berurutan. */
  answers: { number: number; silence_before_ms: number | null; evaluation: AnswerEvaluation | null }[];
};

const metric = (text: string): Evidence => ({ type: "metric", text });
const time = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} detik`;

const SPEECH_LABELS: Record<string, string> = {
  opening_states_topic: "Pembukaan menyebut topik",
  transitions_clear: "Perpindahan antarbagian",
  has_conclusion: "Kesimpulan atau penutup",
};
const LANGUAGE_LABELS: Record<string, string> = {
  tidak_baku: "Tidak baku",
  campur_inggris: "Campur bahasa Inggris",
  istilah: "Istilah keliru",
  sikap: "Sikap",
  sapaan: "Salam",
};
// [butir, nilai yang bermasalah, keterangan]
const ANSWER_PROBLEMS: Record<string, [string, boolean, string][]> = {
  ketepatan_jawaban: [
    ["core_answered", false, "inti pertanyaan belum terjawab"],
    ["on_topic", false, "melenceng dari pertanyaan"],
    ["data_based", false, "belum menyebut data atau contoh pendukung"],
  ],
  penguasaan_materi: [
    ["consistent_with_deck", false, "bertentangan dengan materi"],
    ["guessing", true, "terkesan menebak atau mengelak"],
  ],
  cara_menjawab: [
    ["concise", false, "berbelit atau berulang"],
    ["appropriate_language", false, "bahasa kurang sesuai"],
    ["responds_to_challenge", false, "sanggahan belum ditanggapi"],
  ],
};

function answerEvidence(aspectId: string, answers: EvidenceInput["answers"]): Evidence[] {
  const evidence: Evidence[] = [];
  for (const { number, evaluation } of answers) {
    if (!evaluation) {
      evidence.push(metric(`Pertanyaan ${number}: penilaian jawaban gagal, tidak ikut dihitung.`));
      continue;
    }
    if (evaluation.no_substance) {
      evidence.push(metric(`Pertanyaan ${number}: belum ada isi jawaban.`));
      continue;
    }
    for (const [item, bad, label] of ANSWER_PROBLEMS[aspectId]) {
      const check = evaluation.items[item];
      if (!check || !check.valid || check.value !== bad) continue;
      const text = `Pertanyaan ${number}: ${label}`;
      evidence.push(check.evidence ? { type: "quote", text: `${text} ("${check.evidence}")` } : metric(`${text}.`));
    }
  }
  return evidence;
}

export function aspectEvidence(aspectId: string, input: EvidenceInput): Evidence[] {
  const { metrics } = input;
  const found = ((): Evidence[] => {
    switch (aspectId) {
      case "ketepatan_jawaban":
      case "penguasaan_materi":
      case "cara_menjawab":
        return answerEvidence(aspectId, input.answers);
      case "kesigapan":
        return input.answers.flatMap((a) =>
          a.silence_before_ms === null
            ? []
            : [metric(`Pertanyaan ${a.number}: mulai bicara setelah ${seconds(a.silence_before_ms)}.`)],
        );
      case "struktur_alur":
        return [
          ...(input.structureItems ?? [])
            .filter((item) => item.valid !== false && !item.pass)
            .map((item) =>
              metric(item.id === "sections_ordered" ? "Urutan bagian perlu dirapikan." : `Slide: ${item.label ?? item.id} tidak terbaca.`),
            ),
          ...(input.speechStructure ?? [])
            .filter((item) => item.valid !== false)
            .map((item): Evidence =>
              item.pass && item.evidence
                ? { type: "quote", text: `${SPEECH_LABELS[item.id] ?? item.id}: "${item.evidence}"` }
                : metric(`${SPEECH_LABELS[item.id] ?? item.id}: ${item.pass ? "ada" : "belum terlihat"}.`),
            ),
        ];
      case "bahasa_sikap":
        return (input.languageFindings ?? []).map((item): Evidence => {
          const label = LANGUAGE_LABELS[item.type] ?? item.type;
          return item.quote
            ? { type: "quote", text: `${label}: "${item.quote}". Saran: ${item.suggestion}`, at_ms: item.at_ms }
            : metric(`${label}: ${item.suggestion}`);
        });
      case "cakupan_materi":
        return (input.coverageFindings ?? []).map((item) => ({
          type: "slide",
          text: item.type === "angka_berbeda" ? item.text : `Belum dibahas: ${item.text}`,
          slide_no: item.slide_no,
          at_ms: item.at_ms,
        }));
      case "waktu_proporsi":
        return metrics ? [metric(`Durasi ${time(metrics.duration_ms)} dari target ${time(input.targetSec * 1000)}.`)] : [];
      case "terpaku_slide": {
        const aspect = input.rubric.aspects.find((a) => a.id === aspectId)?.scoring;
        const flagAt = aspect?.method === "linear_per_slide" ? (aspect.flag_at ?? 1) : 1;
        return (metrics?.per_slide ?? []).flatMap((slide) =>
          (slide.speech_from_slide_ratio ?? 0) >= flagAt
            ? [{
                type: "slide" as const,
                text: `${Math.round(slide.speech_from_slide_ratio! * 100)}% ucapan sama dengan teks slide.`,
                slide_no: slide.slide_no,
              }]
            : [],
        );
      }
      case "kata_penambal":
        return metrics
          ? [metric(`${metrics.filler_count} kata penambal (${metrics.filler_per_min} per menit). Perkiraan: transkripsi bisa melewatkannya.`)]
          : [];
      case "keterbacaan_slide":
        return input.slides.flatMap((slide) => {
          const notes = [
            slide.word_count > input.readability.maxWords && `${slide.word_count} kata`,
            slide.min_font_size_pt !== null &&
              slide.min_font_size_pt < input.readability.minFontPt &&
              `huruf terkecil ${slide.min_font_size_pt} pt`,
          ].filter(Boolean);
          return notes.length ? [{ type: "slide" as const, text: notes.join(", "), slide_no: slide.slide_no }] : [];
        });
      default:
        return [];
    }
  })();
  return found.slice(0, MAX_EVIDENCE);
}
