"use client";

import { useState } from "react";

import type { AudioLevelCategory } from "@/components/mic/audio-level-indicator";
import type { MicErrorKind } from "@/components/mic/microphone-error-state";
import { MicTestView } from "@/components/mic-test-view";
import { SessionHeader } from "@/components/session/session-header";
import type { MicStatus } from "@/components/types";

type PreviewMode =
  | "initial"
  | "requesting"
  | "listening_none"
  | "low"
  | "ok"
  | "high"
  | "permission_denied"
  | "unsupported"
  | "device_missing";

const MOCK_BANDS: Record<AudioLevelCategory, number[]> = {
  none: [0.1, 0.08, 0.12, 0.09, 0.11, 0.08, 0.1, 0.09, 0.12, 0.08, 0.1, 0.09, 0.11, 0.08, 0.1, 0.08],
  low: [0.14, 0.18, 0.22, 0.16, 0.2, 0.15, 0.24, 0.19, 0.21, 0.16, 0.18, 0.14, 0.2, 0.15, 0.17, 0.12],
  ok: [0.25, 0.42, 0.58, 0.72, 0.65, 0.48, 0.78, 0.62, 0.54, 0.7, 0.6, 0.45, 0.52, 0.38, 0.44, 0.28],
  high: [0.75, 0.88, 0.96, 1, 0.94, 0.89, 1, 0.95, 0.92, 0.98, 0.9, 0.85, 0.93, 0.88, 0.84, 0.78],
};

export function CekSuaraPreview() {
  const [mode, setMode] = useState<PreviewMode>("ok");

  const status: MicStatus =
    mode === "initial" || mode === "requesting"
      ? "idle"
      : mode === "listening_none"
        ? "listening"
        : "detected";

  const levelCategory: AudioLevelCategory =
    mode === "low" ? "low" : mode === "high" ? "high" : mode === "ok" ? "ok" : "none";

  const errorKind: MicErrorKind | null =
    mode === "permission_denied" || mode === "unsupported" || mode === "device_missing"
      ? mode
      : null;

  const level =
    mode === "low" ? 0.16 : mode === "high" ? 0.92 : mode === "ok" ? 0.58 : 0.04;

  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Cek Suara:</span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              "initial",
              "requesting",
              "listening_none",
              "low",
              "ok",
              "high",
              "permission_denied",
              "unsupported",
              "device_missing",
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

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-8 sm:px-8">
        <MicTestView
          status={status}
          level={level}
          bands={MOCK_BANDS[levelCategory]}
          levelCategory={levelCategory}
          requesting={mode === "requesting"}
          error={null}
          errorKind={errorKind}
          sessionMeta={{ durationMinutes: 7, roleLabel: "Juri lomba", slideCount: 12 }}
          onStart={() => setMode("ok")}
          onRetest={() => setMode("listening_none")}
          onReload={() => setMode("initial")}
          onContinue={() => setMode("ok")}
        />
      </main>
    </div>
  );
}
