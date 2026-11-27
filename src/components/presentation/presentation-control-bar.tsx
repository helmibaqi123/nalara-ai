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
      {/* Di HP: Sebelumnya dan Berikutnya sebaris, tombol utama selebar layar di bawahnya. */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-[28px] border border-white/10 bg-[#2A3245] px-3 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.42)] backdrop-blur-xs sm:w-auto sm:flex-nowrap sm:justify-center sm:gap-3 sm:rounded-full sm:px-4">
        <button
          type="button"
          onClick={onPrevious}
          disabled={slide <= 1}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-semibold text-white/95 transition duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter disabled:cursor-not-allowed disabled:opacity-35"
        >
          <span aria-hidden="true">←</span>
          <span>Sebelumnya</span>
        </button>

        <span className="hidden sm:flex">
          <LiveMicIndicator level={micLevel} disconnected={micDisconnected} />
        </span>

        <button
          type="button"
          onClick={onNext}
          disabled={slide >= totalSlides}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-semibold text-white/95 transition duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter disabled:cursor-not-allowed disabled:opacity-35"
        >
          <span>Berikutnya</span>
          <span aria-hidden="true">→</span>
        </button>

        <span aria-hidden="true" className="hidden h-8 w-px bg-white/15 sm:block" />

        {recording ? (
          <button
            type="button"
            onClick={onRequestFinish}
            className="order-last inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-white px-7 py-2 sm:order-none sm:w-auto text-base font-semibold text-ink transition duration-150 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter"
          >
            Selesai presentasi
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="order-last inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-white px-7 py-2 sm:order-none sm:w-auto text-base font-semibold text-ink transition duration-150 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter"
          >
            Mulai presentasi
          </button>
        )}
      </div>
    </div>
  );
}
