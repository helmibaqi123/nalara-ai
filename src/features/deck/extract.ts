// Berjalan di browser saja. File PDF tidak pernah diunggah; hanya teks per slide yang dikirim.
import type { PDFDocumentProxy } from "pdfjs-dist";

import type { DeckSlideInput } from "@/lib/analysis/deck-metrics";
import { summarizePage, type TextItemLike } from "@/lib/analysis/pdf-page";

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_SLIDES = 40;

export type ExtractedDeck = { fileHash: string; slides: DeckSlideInput[]; pdf: PDFDocumentProxy };

export class DeckError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DeckError";
  }
}

// Build "legacy" agar tetap jalan di browser HP yang lebih lama.
async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  return pdfjs;
}

async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function extractDeck(file: File, referenceHeight: number): Promise<ExtractedDeck> {
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new DeckError("File harus PDF. Ekspor PPT/PPTX ke PDF terlebih dahulu.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new DeckError("Ukuran PDF maksimal 20 MB. Kompres gambar lalu ekspor ulang.");
  }

  let buffer: ArrayBuffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    throw new DeckError("File PDF tidak bisa dibuka. Pastikan file masih tersedia lalu coba lagi.");
  }

  const fileHash = await sha256Hex(buffer);
  let pdf: PDFDocumentProxy;
  try {
    const pdfjs = await loadPdfjs();
    pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer.slice(0)) }).promise;
  } catch {
    throw new DeckError("PDF tidak bisa dibaca. File mungkin rusak atau memakai kata sandi.");
  }
  if (pdf.numPages > MAX_SLIDES) {
    throw new DeckError(`Maksimal ${MAX_SLIDES} slide. Deck ini ${pdf.numPages} slide.`);
  }

  const slides: DeckSlideInput[] = [];
  try {
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const { height } = page.getViewport({ scale: 1 });
      const textContent = await page.getTextContent();
      const items = textContent.items.filter((item) => "str" in item) as TextItemLike[];
      slides.push({ slide_no: number, ...summarizePage(items, height, referenceHeight) });
    }
  } catch {
    throw new DeckError("Sebagian halaman PDF gagal dibaca. Ekspor ulang file PDF kamu lalu coba lagi.");
  }

  if (slides.every((slide) => !slide.text.trim())) {
    throw new DeckError("Deck tidak memiliki teks yang bisa dibaca. Di Canva, jangan centang Flatten PDF.");
  }
  return { fileHash, slides, pdf };
}
