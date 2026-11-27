"use client";

import { useState } from "react";

import { QaView } from "@/components/qa-view";
import { SessionHeader } from "@/components/session/session-header";
import type { QaPhase } from "@/components/types";

const MODES = {
  siap: { phase: "ready" },
  bicara: { phase: "speaking" },
  menjawab: { phase: "recording" },
  mikir: { phase: "thinking" },
  lanjutan: { phase: "speaking", followup: true },
  error: { phase: "ready", error: true },
} satisfies Record<string, { phase: QaPhase; followup?: boolean; error?: boolean }>;

type PreviewMode = keyof typeof MODES;

export function TanyaJawabPreview() {
  const [mode, setMode] = useState<PreviewMode>("siap");
  const cfg: { phase: QaPhase; followup?: boolean; error?: boolean } = MODES[mode];

  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Tanya Jawab:</span>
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

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-4 sm:px-8">
        <QaView
          maxMs={120_000}
          canResend={false}
          onResend={() => {}}
          answeredCount={1}
          targetCount={4}
          roleLabel="Juri lomba"
          questionText={
            cfg.followup
              ? "Data 45% itu dari berapa responden?"
              : "Bagaimana Anda memvalidasi angka 45% pada slide 5?"
          }
          isFollowup={!!cfg.followup}
          phase={cfg.phase}
          elapsedMs={38_000}
          error={cfg.error ? "Gagal memproses jawaban. Rekamanmu aman, coba lagi." : null}
          onReplay={() => setMode("bicara")}
          onStartAnswer={() => setMode("menjawab")}
          onStopAnswer={() => setMode("mikir")}
          onEnd={() => setMode("siap")}
        />
      </main>
    </div>
  );
}
