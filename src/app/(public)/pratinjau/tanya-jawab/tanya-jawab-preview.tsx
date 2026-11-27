"use client";

import { useEffect, useState } from "react";

import type { AnalysisStepItem } from "@/components/analysis/analysis-step-indicator";
import { type MicIssue, QaView } from "@/components/qa-view";
import { SessionHeader } from "@/components/session/session-header";
import type { QaPhase } from "@/components/types";

const MODES = {
  siap: { phase: "ready" },
  bicara: { phase: "speaking" },
  menjawab: { phase: "recording" },
  mikir: { phase: "thinking" },
  lanjutan: { phase: "speaking", followup: true },
  "suara pelan": { phase: "ready", micIssue: "quiet" },
  "mic mati": { phase: "ready", micIssue: "no-mic" },
  selesai: { phase: "ready", completed: true },
  error: { phase: "ready", error: true },
} satisfies Record<
  string,
  { phase: QaPhase; followup?: boolean; micIssue?: MicIssue; completed?: boolean; error?: boolean }
>;

type PreviewMode = keyof typeof MODES;

const EVAL_STEPS: AnalysisStepItem[] = [
  { id: "grade", label: "Menilai 4 jawaban", status: "completed" },
  { id: "score", label: "Menghitung skor...", status: "processing" },
  { id: "advice", label: "Menulis saran", status: "pending" },
];

export function TanyaJawabPreview() {
  const [mode, setMode] = useState<PreviewMode>("siap");
  const [micLevel, setMicLevel] = useState(0.4);
  const cfg: { phase: QaPhase; followup?: boolean; micIssue?: MicIssue; completed?: boolean; error?: boolean } =
    MODES[mode];

  // Simulasi level mic supaya cincin "Mendengarkan" bergerak.
  useEffect(() => {
    if (cfg.phase !== "recording") return;
    const id = setInterval(() => setMicLevel(Math.random()), 160);
    return () => clearInterval(id);
  }, [cfg.phase]);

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
          answeredCount={cfg.completed ? 4 : 1}
          targetCount={4}
          roleLabel="Juri lomba"
          questionText={
            cfg.followup
              ? "Data 45% itu dari berapa responden?"
              : "Bagaimana Anda memvalidasi angka 45% pada slide 5?"
          }
          isFollowup={!!cfg.followup}
          slideNos={[5]}
          phase={cfg.phase}
          elapsedMs={38_000}
          micLevel={micLevel}
          micIssue={cfg.micIssue ?? null}
          error={cfg.error ? "Gagal memproses jawaban. Rekamanmu aman, coba lagi." : null}
          completed={!!cfg.completed}
          evaluationSteps={EVAL_STEPS}
          evaluationBusy
          onReplay={() => setMode("bicara")}
          onStartAnswer={() => setMode("menjawab")}
          onStopAnswer={() => setMode("mikir")}
          onEnd={() => setMode("selesai")}
          onRetry={() => setMode("siap")}
          onViewReport={() => {}}
        />
      </main>
    </div>
  );
}
