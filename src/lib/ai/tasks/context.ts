// Modul dan format data yang dipakai bersama oleh tugas AI.
import { slideAt, type Segment, type SlideEvent } from "@/lib/analysis/speech-metrics";
import { AppError } from "@/lib/errors";
import { content } from "@/lib/modules";

export type DeckSlide = { slide_no: number; title: string | null; text: string };

const MAX_SLIDE_CHARS = 2000;
const MAX_DECK_CHARS = 40_000;

export function sessionModules(session: { event_type_id: string; role_id: string; theme_id: string }) {
  const event = content.eventTypes.find((item) => item.id === session.event_type_id);
  const role = content.roles.find((item) => item.id === session.role_id);
  const theme = content.themes.find((item) => item.id === session.theme_id);
  if (!event || !role || !theme) throw new AppError("INTERNAL", "Modul sesi tidak ditemukan.");
  return { event, role, theme };
}

export type SessionModules = ReturnType<typeof sessionModules>;

export function formatDeck(slides: DeckSlide[]): string {
  const limit = Math.min(MAX_SLIDE_CHARS, Math.floor(MAX_DECK_CHARS / Math.max(slides.length, 1)));
  return slides
    .map((slide) => {
      const text = slide.text.trim().slice(0, limit) || "(tidak ada teks terbaca)";
      return `[Slide ${slide.slide_no}] Judul: ${slide.title ?? "(tanpa judul)"}\n${text}`;
    })
    .join("\n\n");
}

export const clock = (ms: number) => {
  const total = Math.floor(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

export function formatTranscript(segments: Segment[], events: SlideEvent[]): string {
  return segments
    .map((segment) => {
      const slideNo = slideAt(events, (segment.start_ms + segment.end_ms) / 2);
      return `[${clock(segment.start_ms)}] (slide ${slideNo}) ${segment.text}`;
    })
    .join("\n");
}
