// Metrik ucapan presentasi. Fungsi murni; semua angka dihitung di sini, bukan oleh LLM.
import { canonicalNumber, normalizeNumbers, spokenNumbers } from "@/lib/analysis/numbers";

export type Word = { w: string; start_ms: number; end_ms: number };
export type Segment = { text: string; start_ms: number; end_ms: number };
export type SlideEvent = { slide_no: number; offset_ms: number };
export type FillerList = { single: string[]; phrases: string[] };
export type SlideText = { slide_no: number; text: string; numbers: string[] };

export type NumberMismatch = { slide_no: number; spoken: string; slide_values: string[]; at_ms: number };

export type SpeechMetrics = {
  duration_ms: number;
  duration_deviation_ratio: number;
  word_count: number;
  wpm: number;
  filler_count: number;
  filler_per_min: number;
  per_slide: { slide_no: number; duration_ms: number; word_count: number; speech_from_slide_ratio: number | null }[];
  number_mismatches: NumberMismatch[];
};

const NGRAM = 3;
const MIN_WORDS_FOR_RATIO = 10;

const round = (value: number, digits = 3) => Number(value.toFixed(digits));

const plainTokens = (text: string) =>
  normalizeNumbers(text.toLowerCase())
    .replace(/[^\p{L}\p{N}%]+/gu, " ")
    .split(" ")
    .filter(Boolean);

export function slideAt(events: SlideEvent[], ms: number): number {
  let current = events[0]?.slide_no ?? 1;
  for (const event of events) {
    if (event.offset_ms > ms) break;
    current = event.slide_no;
  }
  return current;
}

export function countFillers(words: Word[], fillers: FillerList): number {
  // Huruf berulang diringkas: "eeee" dan "eee" dianggap sama.
  const squash = (token: string) => token.replace(/(.)\1+/g, "$1");
  const tokens = words.map((word) => word.w.toLowerCase().replace(/[^\p{L}]/gu, "")).filter(Boolean);
  const singles = new Set(fillers.single.map(squash));

  let count = tokens.filter((token) => token.length >= 2 && singles.has(squash(token))).length;
  for (const phrase of fillers.phrases) {
    const parts = phrase.split(" ");
    for (let i = 0; i + parts.length <= tokens.length; i++) {
      if (parts.every((part, j) => tokens[i + j] === part)) count++;
    }
  }
  return count;
}

/** Porsi ucapan yang berasal dari teks slide (rangkaian tiga kata yang sama). */
export function speechFromSlideRatio(spoken: string, slideText: string): number | null {
  const tokens = plainTokens(spoken);
  if (tokens.length < MIN_WORDS_FOR_RATIO) return null;

  const source = plainTokens(slideText);
  const grams = new Set<string>();
  for (let i = 0; i + NGRAM <= source.length; i++) grams.add(source.slice(i, i + NGRAM).join(" "));

  const covered = new Array<boolean>(tokens.length).fill(false);
  for (let i = 0; i + NGRAM <= tokens.length; i++) {
    if (grams.has(tokens.slice(i, i + NGRAM).join(" "))) covered.fill(true, i, i + NGRAM);
  }
  return round(covered.filter(Boolean).length / tokens.length);
}

// Hanya angka yang cukup khas dibandingkan; angka kecil terlalu sering muncul wajar dalam ucapan.
function numberKind(value: string): "persen" | "tahun" | "besar" | null {
  if (value.endsWith("%")) return "persen";
  const number = Number(value);
  if (Number.isInteger(number) && number >= 1900 && number <= 2100) return "tahun";
  return number >= 100 ? "besar" : null;
}

export function findNumberMismatches(segments: Segment[], events: SlideEvent[], slides: SlideText[]): NumberMismatch[] {
  const bySlide = new Map(slides.map((slide) => [slide.slide_no, slide.numbers.map(canonicalNumber)]));
  const all = [...bySlide.values()].flat();
  const found = new Map<string, NumberMismatch>();

  for (const segment of segments) {
    const slideNo = slideAt(events, (segment.start_ms + segment.end_ms) / 2);
    for (const spoken of spokenNumbers(segment.text)) {
      const kind = numberKind(spoken);
      if (!kind) continue;
      const value = Number(spoken.replace("%", ""));
      // Pembulatan lisan ("sekitar 85%" untuk 84,7%) bukan perbedaan.
      const known = all.some(
        (other) => numberKind(other) === kind && (other === spoken || Math.round(Number(other.replace("%", ""))) === value),
      );
      const sameKind = (bySlide.get(slideNo) ?? []).filter((other) => numberKind(other) === kind);
      if (known || sameKind.length === 0) continue;
      found.set(`${slideNo}:${spoken}`, { slide_no: slideNo, spoken, slide_values: sameKind, at_ms: segment.start_ms });
    }
  }
  return [...found.values()];
}

export function computeSpeechMetrics(input: {
  words: Word[];
  segments: Segment[];
  events: SlideEvent[];
  slides: SlideText[];
  durationMs: number;
  targetSec: number;
  fillers: FillerList;
}): SpeechMetrics {
  const { words, events, slides, durationMs, targetSec, fillers } = input;
  const minutes = Math.max(durationMs / 60_000, 1 / 60);
  const fillerCount = countFillers(words, fillers);

  const perSlide = slides.map((slide) => {
    const duration = events.reduce((sum, event, index) => {
      if (event.slide_no !== slide.slide_no) return sum;
      const end = events[index + 1]?.offset_ms ?? durationMs;
      return sum + Math.max(end - event.offset_ms, 0);
    }, 0);
    const spoken = words.filter((word) => slideAt(events, (word.start_ms + word.end_ms) / 2) === slide.slide_no);
    return {
      slide_no: slide.slide_no,
      duration_ms: duration,
      word_count: spoken.length,
      speech_from_slide_ratio: speechFromSlideRatio(spoken.map((word) => word.w).join(" "), slide.text),
    };
  });

  return {
    duration_ms: durationMs,
    duration_deviation_ratio: round(Math.abs(durationMs / 1000 - targetSec) / targetSec),
    word_count: words.length,
    wpm: round(words.length / minutes, 1),
    filler_count: fillerCount,
    filler_per_min: round(fillerCount / minutes, 2),
    per_slide: perSlide,
    number_mismatches: findNumberMismatches(input.segments, events, slides),
  };
}
