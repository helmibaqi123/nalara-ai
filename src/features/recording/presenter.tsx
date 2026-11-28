"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState } from "react";

import { PresenterView } from "@/components/presenter-view";
import { useToast } from "@/components/toast";
import { pickMimeType, type AudioMime } from "@/features/recording/media";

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
  onBack?: () => void;
};

export function Presenter({ pdf, targetSec, stream, onFinish, onBack }: Props) {
  const toast = useToast();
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
    if (!mime) {
      toast.error("Browser ini tidak mendukung perekaman audio.", {
        id: "presenter-rec",
        description: "Gunakan Chrome, Edge, atau Safari versi terbaru.",
        dedupeKey: "presenter-unsupported",
      });
      return;
    }

    try {
      const chunks: Blob[] = [];
      const instance = new MediaRecorder(stream, { mimeType: mime.full, audioBitsPerSecond: 32_000 });
      instance.ondataavailable = (event) => chunks.push(event.data);
      instance.onerror = () => {
        recorder.current = null;
        setRecording(false);
        toast.error("Perekaman presentasi terhenti.", {
          id: "presenter-rec",
          description: "Terjadi gangguan pada perangkat mikrofon. Kembali ke tes mikrofon lalu coba lagi.",
          dedupeKey: "presenter-rec-error",
        });
      };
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
    } catch {
      setRecording(false);
      toast.error("Gagal memulai rekaman presentasi.", {
        id: "presenter-rec",
        description: "Periksa akses mikrofon lalu coba kembali.",
        dedupeKey: "presenter-start-error",
      });
    }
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

  return (
    <PresenterView
      canvasRef={canvas}
      slide={slide}
      totalSlides={pdf.numPages}
      elapsedMs={elapsed}
      targetMs={targetSec * 1000}
      recording={recording}
      onStart={start}
      onStop={stop}
      onPrevious={() => go(slide - 1)}
      onNext={() => go(slide + 1)}
      onBack={onBack}
    />
  );
}
