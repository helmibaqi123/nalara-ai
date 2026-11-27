// Memastikan kutipan dari LLM benar-benar ada di data (CLAUDE.md: verifyEvidence). Fungsi murni.
import { normalizeNumbers } from "@/lib/analysis/numbers";

export type EvidenceLine = { text: string; start_ms: number };

const MIN_SIMILARITY = 0.85;

export function tokenize(text: string): string[] {
  return normalizeNumbers(text.toLowerCase())
    .replace(/(?<!\d)[.,]|[.,](?!\d)/g, " ")
    .replace(/[^\p{L}\p{N}%.,]+/gu, " ")
    .split(" ")
    .filter(Boolean);
}

function distance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}

const similarity = (a: string, b: string) => 1 - distance(a, b) / Math.max(a.length, b.length, 1);

// Potongan teks asli yang paling mirip dengan kutipan, mulai dari baris tempat ditemukan.
function originalText(quote: string, wanted: string[], lines: EvidenceLine[], from: EvidenceLine): string {
  const start = lines.indexOf(from);
  const words = lines.slice(start, start + 3).flatMap((line) => line.text.split(/\s+/).filter(Boolean));
  const length = quote.split(/\s+/).filter(Boolean).length;
  const target = wanted.join(" ");

  let best = { text: quote, score: 0 };
  for (let size = Math.max(length - 1, 1); size <= length + 3; size++) {
    for (let i = 0; i + size <= words.length; i++) {
      const text = words.slice(i, i + size).join(" ");
      const score = similarity(tokenize(text).join(" "), target);
      if (score > best.score) best = { text, score };
    }
  }
  return best.text.replace(/[.,;:]+$/, "");
}

/**
 * Mencari kutipan di data. Mengembalikan waktu dan teks ASLI di data (bukan tulisan model),
 * atau null bila kutipan tidak ada.
 */
export function verifyEvidence(quote: string, lines: EvidenceLine[]): { start_ms: number; text: string } | null {
  const wanted = tokenize(quote);
  if (wanted.length === 0) return null;
  const haystack = lines.flatMap((line) => tokenize(line.text).map((token) => ({ token, line })));
  const found = (line: EvidenceLine) => ({ start_ms: line.start_ms, text: originalText(quote, wanted, lines, line) });

  for (let i = 0; i + wanted.length <= haystack.length; i++) {
    if (wanted.every((token, j) => haystack[i + j].token === token)) return found(haystack[i].line);
  }
  // Kutipan sangat pendek harus persis.
  if (wanted.length < 3) return null;

  const target = wanted.join(" ");
  const known = new Set(wanted);
  for (const size of [wanted.length, wanted.length - 1, wanted.length + 1]) {
    for (let i = 0; i + size <= haystack.length; i++) {
      const window = haystack.slice(i, i + size);
      if (window.filter((item) => known.has(item.token)).length < wanted.length * 0.6) continue;
      const candidate = window.map((item) => item.token).join(" ");
      if (similarity(candidate, target) >= MIN_SIMILARITY) return found(window[0].line);
    }
  }
  return null;
}
