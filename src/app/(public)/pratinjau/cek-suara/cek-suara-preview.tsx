"use client";

import { useEffect, useState } from "react";

import { MicTestView } from "@/components/mic-test-view";
import { SessionHeader } from "@/components/session/session-header";
import type { MicStatus } from "@/components/types";

type ModeCfg = {
  status: MicStatus;
  level?: number;
  error?: string;
};

const MODES = {
  awal: { status: "idle" },
  "siap (default)": { status: "listening" },
  mendengarkan: { status: "detected", level: 0.58 },
  "terlalu pelan": { status: "detected", level: 0.16 },
  "terlalu keras": { status: "detected", level: 0.92 },
  "izin ditolak": { status: "idle", error: "Izin mikrofon ditolak atau mikrofon tidak ditemukan. Izinkan akses mikrofon lalu coba lagi." },
} satisfies Record<string, ModeCfg>;

type PreviewMode = keyof typeof MODES;

export function CekSuaraPreview() {
  const [mode, setMode] = useState<PreviewMode>("mendengarkan");
  const cfg: ModeCfg = MODES[mode];
  const [jitter, setJitter] = useState(1);
  const level = (cfg.level ?? 0) * jitter;

  // Simulasi level mic supaya cincin orb bergerak.
  useEffect(() => {
    const id = setInterval(() => setJitter(0.6 + Math.random() * 0.4), 160);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Cek Suara:</span>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(MODES) as PreviewMode[]).map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => setMode(next)}
              className={`rounded-lg border px-2.5 py-1 font-medium ${
                mode === next ? "border-navy bg-navy text-white" : "border-warm-border text-ink"
              }`}
            >
              {next}
            </button>
          ))}
        </div>
      </div>

      <SessionHeader />

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-8 sm:px-8">
        <MicTestView
          status={cfg.status}
          level={level}
          error={cfg.error ?? null}
          onStart={() => setMode("siap (default)")}
          onContinue={() => {}}
        />
      </main>
    </div>
  );
}
