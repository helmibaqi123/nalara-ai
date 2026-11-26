"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState } from "react";

import { PresenterView } from "@/components/presenter-view";
import { pickMimeType, type AudioMime } from "@/features/recording/media";

const GRACE_SEC = 180;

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
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [maxReached, setMaxReached] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micDisconnected, setMicDisconnected] = useState(false);
  const [slideLoading, setSlideLoading] = useState(true);
  const [slideError, setSlideError] = useState<string | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [renderNonce, setRenderNonce] = useState(0);

  const canvas = useRef<HTMLCanvasElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const startedAt = useRef(0);
  const events = useRef<SlideEvent[]>([]);
  const finishedRef = useRef(false);
  const smoothedMic = useRef(0);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") {
      recorder.current.stop();
    }
  }, []);

  const go = useCallback(
    (next: number) => {
      const target = Math.min(Math.max(next, 1), pdf.numPages);
      if (target === slide) return;
      setSlide(target);
      if (recorder.current?.state === "recording") {
        events.current.push({
          slide_no: target,
          offset_ms: Math.round(performance.now() - startedAt.current),
        });
      }
    },
    [pdf.numPages, slide],
  );

  const start = useCallback(() => {
    if (recorder.current?.state === "recording" || finishedRef.current) return;
    setRecordingError(null);
    const mime = pickMimeType();
    if (!mime) {
      setRecordingError("Browser tidak mendukung format rekaman audio.");
      return;
    }

    try {
      const chunks: Blob[] = [];
      const instance = new MediaRecorder(stream, {
        mimeType: mime.full,
        audioBitsPerSecond: 32_000,
      });
      instance.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      instance.onerror = () => {
        setRecordingError("Terjadi gangguan saat merekam audio.");
      };
      instance.onstop = () => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        setRecording(false);
        const durationMs = Math.round(performance.now() - startedAt.current);
        stream.getTracks().forEach((track) => track.stop());
        onFinish({
          blob: new Blob(chunks, { type: mime.base }),
          mime: mime.base,
          durationMs,
          slideEvents: events.current,
        });
      };

      recorder.current = instance;
      startedAt.current = performance.now();
      events.current = [{ slide_no: slide, offset_ms: 0 }];
      instance.start(1000);
      setRecording(true);
    } catch {
      setRecordingError("Perekaman tidak dapat dimulai. Periksa izin mikrofonmu.");
    }
  }, [onFinish, slide, stream]);

  // Monitor level mikrofon & deteksi perangkat terputus selama presentasi.
  useEffect(() => {
    const audioTrack = stream.getAudioTracks()[0];
    const handleEnded = () => setMicDisconnected(true);
    audioTrack?.addEventListener("ended", handleEnded);

    let context: AudioContext | null = null;
    let frame = 0;

    try {
      context = new AudioContext();
      const analyser = context.createAnalyser();
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);

      const tick = () => {
        analyser.getFloatTimeDomainData(samples);
        const rms = Math.sqrt(
          samples.reduce((sum, value) => sum + value * value, 0) / samples.length,
        );
        smoothedMic.current = smoothedMic.current * 0.72 + Math.min(rms * 8, 1) * 0.28;
        setMicLevel(smoothedMic.current);
        frame = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Tetap lanjutkan perekaman bila Web Audio analyser tidak tersedia.
    }

    return () => {
      cancelAnimationFrame(frame);
      audioTrack?.removeEventListener("ended", handleEnded);
      if (context) void context.close();
    };
  }, [stream]);

  // Timer dan henti paksa pada target + 3 menit.
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      const ms = performance.now() - startedAt.current;
      setElapsed(ms);
      if (ms >= (targetSec + GRACE_SEC) * 1000) {
        setMaxReached(true);
        stop();
      }
    }, 250);
    return () => clearInterval(timer);
  }, [recording, targetSec, stop]);

  // Peringatan sebelum menutup tab saat masih merekam.
  useEffect(() => {
    if (!recording) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [recording]);

  // Navigasi keyboard (abaikan saat dialog konfirmasi terbuka atau fokus di input).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (confirmOpen) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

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
  }, [confirmOpen, go, slide]);

  // Render halaman PDF ke canvas sambil menjaga rasio aspek asli.
  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | undefined;

    void (async () => {
      setSlideLoading(true);
      setSlideError(null);
      try {
        const page = await pdf.getPage(slide);
        const element = canvas.current;
        if (cancelled || !element) return;

        const containerWidth = element.parentElement?.clientWidth ?? 800;
        const maxHeight = Math.max(240, window.innerHeight - 190);
        const base = page.getViewport({ scale: 1 });
        const fitScale = Math.min(containerWidth / base.width, maxHeight / base.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: fitScale * dpr });

        element.width = Math.floor(viewport.width);
        element.height = Math.floor(viewport.height);
        task = page.render({ canvas: element, viewport });
        await task.promise;
        if (!cancelled) setSlideLoading(false);
      } catch {
        if (!cancelled) {
          setSlideLoading(false);
          setSlideError(`Slide ${slide} gagal ditampilkan.`);
        }
      }
    })();

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, renderNonce, slide]);

  return (
    <PresenterView
      canvasRef={canvas}
      slide={slide}
      totalSlides={pdf.numPages}
      elapsedMs={elapsed}
      targetMs={targetSec * 1000}
      recording={recording}
      micLevel={micLevel}
      micDisconnected={micDisconnected}
      slideLoading={slideLoading}
      slideError={slideError}
      recordingError={recordingError}
      maxReached={maxReached}
      confirmOpen={confirmOpen}
      onConfirmOpenChange={setConfirmOpen}
      onRetrySlide={() => setRenderNonce((n) => n + 1)}
      onStart={start}
      onStop={stop}
      onPrevious={() => go(slide - 1)}
      onNext={() => go(slide + 1)}
    />
  );
}
