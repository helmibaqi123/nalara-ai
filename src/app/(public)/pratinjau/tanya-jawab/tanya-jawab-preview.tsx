"use client";

import { useState } from "react";

import type { AnalysisStepItem } from "@/components/analysis/analysis-step-indicator";
import { QaView } from "@/components/qa-view";
import { SessionHeader } from "@/components/session/session-header";
import type { QaPhase } from "@/components/types";

type PreviewMode =
  | "default"
  | "speaking"
  | "recording"
  | "thinking"
  | "followup"
  | "selesai"
  | "error";

const EVAL_STEPS: AnalysisStepItem[] = [
  { id: "grade", label: "Menilai 4 jawaban", status: "completed" },
  { id: "score", label: "Menghitung skor", status: "processing" },
  { id: "advice", label: "Menulis saran", status: "pending" },
];

export function TanyaJawabPreview() {
  const [mode, setMode] = useState<PreviewMode>("default");

  const phase: QaPhase =
    mode === "speaking"
      ? "speaking"
      : mode === "recording"
        ? "recording"
        : mode === "thinking"
          ? "thinking"
          : "ready";

  const isFollowup = mode === "followup";

  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Tanya Jawab:</span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              "default",
              "speaking",
              "recording",
              "thinking",
              "followup",
              "selesai",
              "error",
            ] as const
          ).map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => setMode(next)}
              className={`rounded-lg border px-2.5 py-1 font-medium ${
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

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-6 sm:px-8">
        <QaView
          answeredCount={1}
          targetCount={4}
          roleLabel="Juri lomba"
          questionText={
            isFollowup
              ? "Data 45% itu dari berapa responden?"
              : "Bagaimana Anda memvalidasi angka 45% pada slide 5?"
          }
          isFollowup={isFollowup}
          slideNos={[5]}
          phase={phase}
          elapsedMs={38_000}
          micLevel={0.55}
          error={mode === "error" ? "Gagal memproses jawaban. Rekamanmu aman, coba lagi." : null}
          completed={mode === "selesai"}
          evaluationSteps={EVAL_STEPS}
          evaluationBusy
          onReplay={() => setMode("speaking")}
          onStartAnswer={() => setMode("recording")}
          onStopAnswer={() => setMode("thinking")}
          onEnd={() => setMode("selesai")}
          onRetry={() => setMode("default")}
        />
      </main>
    </div>
  );
}
