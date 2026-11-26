"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { AudioLevelCategory } from "@/components/mic/audio-level-indicator";
import type { MicErrorKind } from "@/components/mic/microphone-error-state";
import { MicTestView, type MicSessionMeta } from "@/components/mic-test-view";
import type { MicStatus } from "@/components/types";
import { canRecord } from "@/features/recording/media";

const SPEECH_LEVEL = 0.02;
const FRAMES_NEEDED = 15;
const BAR_COUNT = 16;

function classifyError(err: unknown): { kind: MicErrorKind; message: string } {
  if (err instanceof DOMException) {
    if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
      return {
        kind: "permission_denied",
        message: "Izinkan akses mikrofon melalui pengaturan situs di browser, lalu coba lagi.",
      };
    }
    if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
      return {
        kind: "device_missing",
        message: "Mikrofon tidak ditemukan. Pastikan perangkat mikrofon sudah terhubung.",
      };
    }
    if (err.name === "NotReadableError" || err.name === "TrackStartError") {
      return {
        kind: "device_busy",
        message: "Mikrofon sedang dipakai aplikasi lain atau tidak bisa diakses.",
      };
    }
  }
  return {
    kind: "device_busy",
    message: "Mikrofon tidak dapat diakses. Periksa perangkatmu lalu coba lagi.",
  };
}

export function MicTest({
  onReady,
  sessionMeta,
}: {
  onReady: (stream: MediaStream) => void;
  sessionMeta?: MicSessionMeta;
}) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [level, setLevel] = useState(0);
  const [bands, setBands] = useState<number[]>(() => Array(BAR_COUNT).fill(0.08));
  const [levelCategory, setLevelCategory] = useState<AudioLevelCategory>("none");
  const [detected, setDetected] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<MicErrorKind | null>(null);
  const handedOver = useRef(false);
  const smoothedRef = useRef(0);

  const stopCurrentStream = useCallback((target: MediaStream | null) => {
    if (!target) return;
    target.getTracks().forEach((track) => track.stop());
  }, []);

  const start = useCallback(async () => {
    if (requesting) return;
    setError(null);
    setErrorKind(null);
    setDetected(false);
    setLevel(0);
    setLevelCategory("none");
    smoothedRef.current = 0;

    if (!canRecord()) {
      setErrorKind("unsupported");
      setError(
        "Browser ini tidak mendukung perekaman audio. Gunakan Chrome, Edge, atau Safari versi terbaru.",
      );
      return;
    }

    setRequesting(true);
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream((prev) => {
        stopCurrentStream(prev);
        return nextStream;
      });
    } catch (cause) {
      const classified = classifyError(cause);
      setErrorKind(classified.kind);
      setError(classified.message);
    } finally {
      setRequesting(false);
    }
  }, [requesting, stopCurrentStream]);

  useEffect(() => {
    if (!stream) return;

    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 256;
    context.createMediaStreamSource(stream).connect(analyser);

    const timeSamples = new Float32Array(analyser.fftSize);
    const freqBins = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;
    let loudFrames = 0;
    let peakLevel = 0;

    const audioTrack = stream.getAudioTracks()[0];
    const handleTrackEnded = () => {
      if (handedOver.current) return;
      setStream(null);
      setErrorKind("device_disconnected");
      setError("Koneksi mikrofon terputus. Hubungkan kembali lalu coba lagi.");
    };
    audioTrack?.addEventListener("ended", handleTrackEnded);

    const tick = () => {
      analyser.getFloatTimeDomainData(timeSamples);
      analyser.getByteFrequencyData(freqBins);

      const rms = Math.sqrt(
        timeSamples.reduce((sum, value) => sum + value * value, 0) / timeSamples.length,
      );
      const rawLevel = Math.min(rms * 8, 1);
      smoothedRef.current = smoothedRef.current * 0.72 + rawLevel * 0.28;
      const smoothed = smoothedRef.current;

      setLevel(smoothed);

      const step = Math.max(1, Math.floor(freqBins.length / BAR_COUNT));
      const nextBands = Array.from({ length: BAR_COUNT }, (_, idx) => {
        const value = freqBins[Math.min(idx * step, freqBins.length - 1)] ?? 0;
        return Math.max(0.08, Math.min(1, value / 200));
      });
      setBands(nextBands);

      if (rms > SPEECH_LEVEL) {
        loudFrames += 1;
        peakLevel = Math.max(peakLevel * 0.96, smoothed);
      }

      if (loudFrames >= FRAMES_NEEDED) {
        setDetected(true);
        const refLevel = Math.max(smoothed, peakLevel);
        if (refLevel < 0.22) {
          setLevelCategory("low");
        } else if (refLevel > 0.85) {
          setLevelCategory("high");
        } else {
          setLevelCategory("ok");
        }
      }

      frame = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      audioTrack?.removeEventListener("ended", handleTrackEnded);
      void context.close();
      // Mikrofon dimatikan kecuali diteruskan ke layar presentasi.
      if (!handedOver.current) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  const status: MicStatus = !stream ? "idle" : detected ? "detected" : "listening";

  return (
    <MicTestView
      status={status}
      level={level}
      bands={bands}
      levelCategory={levelCategory}
      requesting={requesting}
      error={error}
      errorKind={errorKind}
      sessionMeta={sessionMeta}
      onStart={() => void start()}
      onRetest={() => {
        stopCurrentStream(stream);
        setStream(null);
        void start();
      }}
      onReload={() => window.location.reload()}
      onContinue={() => {
        if (!stream || !detected || handedOver.current) return;
        handedOver.current = true;
        onReady(stream);
      }}
    />
  );
}
