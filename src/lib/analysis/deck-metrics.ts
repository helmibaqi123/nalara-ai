// Metrik slide. Fungsi murni; ambang dikirim dari modul rubrik, bukan ditulis di sini.

export type DeckSlideInput = {
  slide_no: number;
  title: string | null;
  text: string;
  min_font_size_pt: number | null;
};

export type ReadabilityThresholds = { maxWords: number; minFontPt: number };

export type SlideMetric = {
  slide_no: number;
  title: string | null;
  word_count: number;
  min_font_size_pt: number | null;
  numbers: string[];
  flags: { dense: boolean; small_font: boolean };
};

export function countWords(text: string): number {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

// Angka pada slide ("45%", "3,5", "1.000.000"), dipakai untuk mencocokkan dengan ucapan.
export function extractNumbers(text: string): string[] {
  const found = text.match(/\d+(?:[.,]\d+)*(?:\s?%)?/g) ?? [];
  return [...new Set(found.map((value) => value.replace(/\s/g, "")))];
}

export function analyzeSlide(slide: DeckSlideInput, thresholds: ReadabilityThresholds): SlideMetric {
  const wordCount = countWords(slide.text);
  return {
    slide_no: slide.slide_no,
    title: slide.title,
    word_count: wordCount,
    min_font_size_pt: slide.min_font_size_pt,
    numbers: extractNumbers(slide.text),
    flags: {
      dense: wordCount > thresholds.maxWords,
      small_font: slide.min_font_size_pt !== null && slide.min_font_size_pt < thresholds.minFontPt,
    },
  };
}
