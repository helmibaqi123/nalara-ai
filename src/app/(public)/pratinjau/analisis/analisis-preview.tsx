"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AnalyzingView } from "@/components/analyzing-view";
import { SessionHeader } from "@/components/session/session-header";

export function AnalisisPreview() {
  const router = useRouter();
  const [mode, setMode] = useState<"processing" | "retry" | "missing">("processing");

  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Analisis:</span>
        <div className="flex flex-wrap gap-1.5">
          {(["processing", "retry", "missing"] as const).map((next) => (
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
          error={mode === "processing" ? null : mode === "missing" ? "Rekaman sudah tidak tersedia. Rekam ulang." : "Koneksi terputus. Coba lagi."}
          canRetry={mode !== "missing"}
          onRetry={() => setMode("processing")}
          onRecordAgain={() => router.push("/pratinjau/cek-suara")}
        />
      </main>
    </div>
  );
}
