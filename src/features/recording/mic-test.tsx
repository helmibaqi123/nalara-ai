"use client";

import { useEffect, useRef, useState } from "react";

import { MicTestView } from "@/components/mic-test-view";
import { useToast } from "@/components/toast";
import { canRecord } from "@/features/recording/media";

const SPEECH_LEVEL = 0.02;
const FRAMES_NEEDED = 15;
// Peringatan volume dinilai dari suara terkeras dalam beberapa detik terakhir, bukan tiap saat,
// agar jeda bicara tidak memunculkannya dan tampilannya tidak berkedip.
const PEAK_WINDOW_MS = 2500;
// Di bawah ini dianggap hening, bukan suara yang terlalu pelan.
const NOISE_FLOOR = 0.1;

/** `peak` = level tertinggi (0 sampai 1) pada jendela waktu. Batasnya sama dengan meter di MicTestView. */
export function micWarning(peak: number): "low" | "high" | null {
  if (peak > 0.85) return "high";
  return peak >= NOISE_FLOOR && peak < 0.22 ? "low" : null;
}

/** `error` = pesan dari alur latihan (mis. rekaman terlalu singkat); ditampilkan bila tes ini sendiri tidak punya pesan. */
export function MicTest({ onReady, error: flowError = null }: { onReady: (stream: MediaStream) => void; error?: string | null }) {
  const toast = useToast();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [level, setLevel] = useState(0);
  const [warning, setWarning] = useState<"low" | "high" | null>(null);
  const [detected, setDetected] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handedOver = useRef(false);
  const startingRef = useRef(false);

  async function start() {
    if (startingRef.current) return;
    startingRef.current = true;
    setStarting(true);
    setError(null);
    if (!canRecord()) {
      const message = "Browser ini tidak mendukung perekaman. Gunakan Chrome, Edge, atau Safari versi terbaru.";
      setError(message);
      toast.error("Browser tidak mendukung perekaman.", {
        id: "mic-test",
        description: "Gunakan Chrome, Edge, atau Safari versi terbaru.",
        dedupeKey: "mic-unsupported",
      });
      startingRef.current = false;
      setStarting(false);
      return;
    }
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ audio: true }));
    } catch {
      const message = "Izin mikrofon ditolak atau mikrofon tidak ditemukan. Izinkan akses mikrofon lalu coba lagi.";
      setError(message);
      toast.error("Gagal mengakses mikrofon.", {
        id: "mic-test",
        description: "Pastikan mikrofon terhubung dan izin browser diberikan, lalu coba lagi.",
        dedupeKey: "mic-denied",
      });
    }
    startingRef.current = false;
    setStarting(false);
  }

  useEffect(() => {
    if (!stream) return;
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let frame = 0;
    let loud = 0;
    const recent: { at: number; level: number }[] = [];

    const tick = () => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      const current = Math.min(rms * 8, 1);
      setLevel(current);
      const now = performance.now();
      recent.push({ at: now, level: current });
      while (recent[0].at < now - PEAK_WINDOW_MS) recent.shift();
      setWarning(micWarning(Math.max(...recent.map((item) => item.level))));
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
        warning={warning}
        starting={starting}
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
