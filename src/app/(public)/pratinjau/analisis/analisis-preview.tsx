"use client";

import { useState } from "react";

import type { AnalysisStepItem } from "@/components/analysis/analysis-step-indicator";
import { AnalyzingView } from "@/components/analyzing-view";
import { SessionHeader } from "@/components/session/session-header";

const STEPS_PROCESSING: AnalysisStepItem[] = [
  { id: "upload", label: "Mengunggah rekaman", status: "completed" },
  { id: "stt", label: "Mengubah suara menjadi teks", status: "completed" },
  { id: "metrics", label: "Menghitung metrik presentasi", status: "processing" },
  { id: "review", label: "Menganalisis isi presentasi", status: "pending" },
  { id: "questions", label: "Menyiapkan pertanyaan penguji", status: "pending" },
];

const STEPS_READY: AnalysisStepItem[] = STEPS_PROCESSING.map((step) => ({
  ...step,
  status: "completed",
}));

export function AnalisisPreview() {
  const [mode, setMode] = useState<"processing" | "ready" | "partial" | "error">("processing");

  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Analisis:</span>
        <div className="flex flex-wrap gap-1.5">
          {(["processing", "ready", "partial", "error"] as const).map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => setMode(next)}
              className={`rounded-lg border px-3 py-1 font-medium ${
                mode === next
                  ? "border-navy bg-navy text-white"
                  : "border-warm-border text-ink"
              }`}
            >
              {next}
            </button>
          ))}
        </div>
      </div>

      <SessionHeader />

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-8 sm:px-8">
        <AnalyzingView
          busy={mode === "processing"}
          error={mode === "error" ? "Layanan analisis sedang sibuk. Coba beberapa saat lagi." : null}
          recoveryHint="Rekamanmu aman. Coba lagi beberapa saat lagi."
          steps={mode === "ready" || mode === "partial" ? STEPS_READY : STEPS_PROCESSING}
          durationMs={408_000}
          targetMs={420_000}
          wpm={mode === "partial" ? null : 142}
          ready={mode === "ready" || mode === "partial"}
          roleLabel="Juri lomba"
          questionCount={4}
          onRetry={() => setMode("processing")}
          onStartQa={() => setMode("ready")}
        />
      </main>
    </div>
  );
}
