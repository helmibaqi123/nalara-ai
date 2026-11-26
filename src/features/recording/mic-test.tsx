"use client";

import { useEffect, useRef, useState } from "react";

import { canRecord } from "@/features/recording/media";

const SPEECH_LEVEL = 0.02;
const FRAMES_NEEDED = 15;

export function MicTest({ onReady }: { onReady: (stream: MediaStream) => void }) {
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
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-medium">Tes mikrofon</h2>
      {!stream && (
        <button type="button" onClick={start} className="self-start rounded-lg bg-neutral-900 px-5 py-3 text-white">
          Aktifkan mikrofon
        </button>
      )}
      {stream && (
        <>
          <p>Ucapkan satu kalimat. Batang di bawah harus bergerak.</p>
          <div className="h-3 w-full overflow-hidden rounded bg-neutral-200" aria-hidden>
            <div className="h-full bg-neutral-900" style={{ width: `${level * 100}%` }} />
          </div>
          <p role="status">{detected ? "Suara terdeteksi." : "Belum ada suara yang cukup keras."}</p>
          <button
            type="button"
            disabled={!detected}
            onClick={() => {
              handedOver.current = true;
              onReady(stream);
            }}
            className="self-start rounded-lg bg-neutral-900 px-5 py-3 text-white disabled:opacity-50"
          >
            Lanjut ke presentasi
          </button>
        </>
      )}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
