"use client";

import { LiveMicIndicator } from "@/components/presentation/live-mic-indicator";

type PresentationControlBarProps = {
  slide: number;
  totalSlides: number;
  recording: boolean;
  micLevel: number;
  micDisconnected?: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onStart: () => void;
  onRequestFinish: () => void;
};

export function PresentationControlBar({
  slide,
  totalSlides,
  recording,
  micLevel,
  micDisconnected = false,
  onPrevious,
  onNext,
  onStart,
  onRequestFinish,
}: PresentationControlBarProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-[#252d40]/95 px-3 py-2 shadow-[0_16px_40px_rgba(0,0,0,0.42)] backdrop-blur-xs sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={onPrevious}
          disabled={slide <= 1}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white/95 transition duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter disabled:cursor-not-allowed disabled:opacity-35 sm:text-sm"
        >
          <span aria-hidden="true">←</span>
          <span>Sebelumnya</span>
        </button>

        <LiveMicIndicator level={micLevel} disconnected={micDisconnected} />

        <button
          type="button"
          onClick={onNext}
          disabled={slide >= totalSlides}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white/95 transition duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter disabled:cursor-not-allowed disabled:opacity-35 sm:text-sm"
        >
          <span>Berikutnya</span>
          <span aria-hidden="true">→</span>
        </button>

        {recording ? (
          <button
            type="button"
            onClick={onRequestFinish}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-1.5 text-xs font-semibold text-white transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter sm:text-sm"
          >
            Selesai presentasi
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-1.5 text-xs font-semibold text-white transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter sm:text-sm"
          >
            Mulai presentasi
          </button>
        )}
      </div>

      <p className="hidden text-[11px] text-white/50 sm:block">
        Tombol ← → di keyboard juga bisa.
      </p>
    </div>
  );
}
