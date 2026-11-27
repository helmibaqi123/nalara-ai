"use client";

import { useEffect, useRef, useState } from "react";

import { MicTestView } from "@/components/mic-test-view";
import { canRecord } from "@/features/recording/media";

const SPEECH_LEVEL = 0.02;
const FRAMES_NEEDED = 15;

/** `error` = pesan dari alur latihan (mis. rekaman terlalu singkat); ditampilkan bila tes ini sendiri tidak punya pesan. */
export function MicTest({ onReady, error: flowError = null }: { onReady: (stream: MediaStream) => void; error?: string | null }) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [level, setLevel] = useState(0);
  const [detected, setDetected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handedOver = useRef(false);

  async function start() {
    setError(null);
    if (!canRecord()) {
      setError("Browser ini tidak mendukung perekaman. Gunakan Chrome, Edge, atau Safari versi terbaru.");
      return;
    }
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ audio: true }));
    } catch {
      setError("Izin mikrofon ditolak atau mikrofon tidak ditemukan. Izinkan akses mikrofon lalu coba lagi.");
    }
  }

  useEffect(() => {
    if (!stream) return;
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let frame = 0;
    let loud = 0;

    const tick = () => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      setLevel(Math.min(rms * 8, 1));
      if (rms > SPEECH_LEVEL && ++loud >= FRAMES_NEEDED) setDetected(true);
      frame = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      void context.close();
      // Mikrofon dimatikan kecuali diteruskan ke layar presentasi.
      if (!handedOver.current) stream.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  return (
    <div className="flex justify-center">
      <MicTestView
        status={!stream ? "idle" : detected ? "detected" : "listening"}
        level={level}
        error={error ?? flowError}
        onStart={() => void start()}
        onContinue={() => {
          if (!stream) return;
          handedOver.current = true;
          onReady(stream);
        }}
      />
    </div>
  );
}
