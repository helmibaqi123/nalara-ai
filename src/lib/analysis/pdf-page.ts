// Merangkum satu halaman PDF dari item teks pdf.js. Fungsi murni.

export type TextItemLike = { str: string; transform: number[]; hasEOL?: boolean };

export type PageSummary = { title: string | null; text: string; min_font_size_pt: number | null };

const MAX_TITLE = 300;
const MAX_TEXT = 5000;
const PAGE_NUMBER_MAX_SIZE = 18;

// Nomor halaman, bullet, dan potongan sangat pendek tidak dipakai untuk ukuran huruf terkecil.
const countsForFontSize = (value: string) => value.trim().length >= 3 && /\p{L}/u.test(value);

export function summarizePage(
  items: TextItemLike[],
  pageHeight: number,
  referenceHeight: number,
): PageSummary {
  const lines: { text: string; size: number }[] = [];
  let text = "";
  let size = 0;
  let minimum: number | null = null;

  const endLine = () => {
    const trimmed = text.replace(/\s+/g, " ").trim();
    if (trimmed) lines.push({ text: trimmed, size });
    text = "";
    size = 0;
  };

  for (const item of items) {
    // Ukuran huruf dinormalkan karena ukuran halaman tiap aplikasi (PowerPoint, Canva) berbeda.
    const fontSize = Math.hypot(item.transform[2] ?? 0, item.transform[3] ?? 0) * (referenceHeight / pageHeight);
    text += item.str;
    if (item.str.trim()) size = Math.max(size, fontSize);
    if (countsForFontSize(item.str) && fontSize > 0) {
      minimum = minimum === null ? fontSize : Math.min(minimum, fontSize);
    }
    if (item.hasEOL) endLine();
  }
  endLine();

  // Buang nomor halaman (angka pendek berhuruf kecil); angka besar sebagai isi slide tetap dipakai.
  const content = lines.filter((line) => !(/^\d{1,3}$/.test(line.text) && line.size < PAGE_NUMBER_MAX_SIZE));

  const largest = content.reduce<(typeof lines)[number] | null>(
    (best, line) => (!best || line.size > best.size + 0.5 ? line : best),
    null,
  );

  return {
    title: largest ? largest.text.slice(0, MAX_TITLE) : null,
    text: content.map((line) => line.text).join("\n").slice(0, MAX_TEXT),
    min_font_size_pt: minimum === null ? null : Math.round(minimum * 10) / 10,
  };
}
