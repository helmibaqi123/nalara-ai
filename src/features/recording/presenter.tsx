"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState } from "react";

import { formatClock, pickMimeType, type AudioMime } from "@/features/recording/media";

const GRACE_SEC = 180;
// Batas server: 18 menit dan 400 catatan pindah slide.
const MAX_DURATION_MS = 1_080_000;
const MAX_SLIDE_EVENTS = 400;

export type SlideEvent = { slide_no: number; offset_ms: number };
export type Recording = { blob: Blob; mime: AudioMime; durationMs: number; slideEvents: SlideEvent[] };

type Props = {
  pdf: PDFDocumentProxy;
  targetSec: number;
  stream: MediaStream;
  onFinish: (recording: Recording) => void;
};

export function Presenter({ pdf, targetSec, stream, onFinish }: Props) {
  const [slide, setSlide] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const startedAt = useRef(0);
  const events = useRef<SlideEvent[]>([]);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  const go = useCallback(
    (next: number) => {
      const target = Math.min(Math.max(next, 1), pdf.numPages);
      if (target === slide) return;
      setSlide(target);
      if (recorder.current?.state === "recording" && events.current.length < MAX_SLIDE_EVENTS) {
        const offset = Math.round(performance.now() - startedAt.current);
        events.current.push({ slide_no: target, offset_ms: Math.min(offset, MAX_DURATION_MS) });
      }
    },
    [pdf.numPages, slide],
  );

  function start() {
    const mime = pickMimeType();
    if (!mime) return;
    const chunks: Blob[] = [];
    const instance = new MediaRecorder(stream, { mimeType: mime.full, audioBitsPerSecond: 32_000 });
    instance.ondataavailable = (event) => chunks.push(event.data);
    instance.onstop = () => {
      // Henti otomatis bisa melewati batas beberapa ratus milidetik.
      const durationMs = Math.min(Math.round(performance.now() - startedAt.current), MAX_DURATION_MS);
      stream.getTracks().forEach((track) => track.stop());
      onFinish({ blob: new Blob(chunks, { type: mime.base }), mime: mime.base, durationMs, slideEvents: events.current });
    };
    recorder.current = instance;
    startedAt.current = performance.now();
    // Rekaman selalu dimulai dari slide pertama, walau pengguna sempat melihat-lihat slide lain.
    setSlide(1);
    events.current = [{ slide_no: 1, offset_ms: 0 }];
    instance.start(1000);
    setRecording(true);
  }

  // Timer dan henti paksa pada target + 3 menit.
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      const ms = performance.now() - startedAt.current;
      setElapsed(ms);
      if (ms >= (targetSec + GRACE_SEC) * 1000) stop();
    }, 250);
    return () => clearInterval(timer);
  }, [recording, targetSec, stop]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (["ArrowRight", "PageDown", " "].includes(event.key)) {
        event.preventDefault();
        go(slide + 1);
      } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
        event.preventDefault();
        go(slide - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, slide]);

  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | undefined;

    void (async () => {
      const page = await pdf.getPage(slide);
      const element = canvas.current;
      if (cancelled || !element) return;
      const width = element.parentElement?.clientWidth ?? 800;
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: (width / base.width) * window.devicePixelRatio });
      element.width = viewport.width;
      element.height = viewport.height;
      task = page.render({ canvas: element, viewport });
      await task.promise.catch(() => undefined); // dibatalkan saat pindah slide
    })();

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, slide]);

  const overTime = elapsed > targetSec * 1000;
  const button = "rounded-lg border border-neutral-400 px-3 py-3 disabled:opacity-40";
  const main = "w-full rounded-lg px-5 py-3 text-white sm:ml-auto sm:w-auto";

  return (
    <section className="flex flex-col gap-3">
      <p className="text-lg" aria-live="off">
        <span className="font-mono">{formatClock(elapsed)}</span> dari {formatClock(targetSec * 1000)}
        {overTime && <strong className="ml-2 text-red-700">Lewat waktu</strong>}
      </p>
      <div className="w-full overflow-hidden rounded-lg border border-neutral-300">
        <canvas ref={canvas} className="block h-auto w-full" aria-label={`Slide ${slide} dari ${pdf.numPages}`} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {/* Tombol pindah slide tetap sebaris di HP karena paling sering ditekan. */}
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start sm:gap-3">
          <button type="button" className={button} onClick={() => go(slide - 1)} disabled={slide === 1}>
            Sebelumnya
          </button>
          <span className="whitespace-nowrap">
            Slide {slide} / {pdf.numPages}
          </span>
          <button type="button" className={button} onClick={() => go(slide + 1)} disabled={slide === pdf.numPages}>
            Berikutnya
          </button>
        </div>
        {recording ? (
          <button type="button" onClick={stop} className={`bg-red-700 ${main}`}>
            Selesai presentasi
          </button>
        ) : (
          <button type="button" onClick={start} className={`bg-neutral-900 ${main}`}>
            Mulai presentasi
          </button>
        )}
      </div>
      {recording && <p role="status">Sedang merekam.</p>}
    </section>
  );
}
