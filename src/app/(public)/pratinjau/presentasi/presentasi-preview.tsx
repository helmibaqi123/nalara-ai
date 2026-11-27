"use client";

import { useEffect, useRef, useState } from "react";

import { PresenterView } from "@/components/presenter-view";

type PreviewMode =
  | "default"
  | "sisa_1_menit"
  | "lewat_waktu"
  | "max_reached"
  | "mic_disconnected"
  | "finish_dialog"
  | "hening_lama";

export function PresentasiPreview() {
  const [mode, setMode] = useState<PreviewMode>("default");
  const [slide, setSlide] = useState(3);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#9ca3af";
    ctx.font = "500 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`Slide ${slide}`, canvas.width / 2, canvas.height / 2);
  }, [slide]);

  const targetMs = 7 * 60 * 1000;
  const elapsedMs =
    mode === "sisa_1_menit"
      ? 6 * 60 * 1000
      : mode === "lewat_waktu"
        ? 7 * 60 * 1000 + 45 * 1000
        : mode === "max_reached"
          ? 10 * 60 * 1000
          : 4 * 60 * 1000 + 12 * 1000;

  return (
    <div className="relative min-h-dvh">
      <div className="fixed top-5 left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#252d40]/95 px-3 py-1.5 text-xs text-white shadow-lg">
        {(
          [
            "default",
            "sisa_1_menit",
            "lewat_waktu",
            "max_reached",
            "mic_disconnected",
            "finish_dialog",
            "hening_lama",
          ] as const
        ).map((next) => (
          <button
            key={next}
            type="button"
            onClick={() => setMode(next)}
            className={`rounded-full px-2.5 py-1 font-medium ${
              mode === next ? "bg-butter text-ink" : "text-white/80 hover:text-white"
            }`}
          >
            {next}
          </button>
        ))}
      </div>

      <PresenterView
        canvasRef={canvasRef}
        slide={slide}
        totalSlides={12}
        elapsedMs={elapsedMs}
        targetMs={targetMs}
        recording={mode !== "max_reached"}
        micLevel={mode === "mic_disconnected" ? 0 : 0.45}
        micDisconnected={mode === "mic_disconnected"}
        maxReached={mode === "max_reached"}
        confirmOpen={mode === "finish_dialog"}
        silenceSec={mode === "hening_lama" ? 8 : null}
        onEndSession={() => setMode("default")}
        onConfirmOpenChange={(open) => setMode(open ? "finish_dialog" : "default")}
        onStart={() => setMode("default")}
        onStop={() => setMode("default")}
        onPrevious={() => setSlide((s) => Math.max(1, s - 1))}
        onNext={() => setSlide((s) => Math.min(12, s + 1))}
      />
    </div>
  );
}
