"use client";

import Image from "next/image";

import { PresentationControlBar } from "@/components/presentation/presentation-control-bar";
import { PresentationTimeProgress } from "@/components/presentation/presentation-time-progress";
import { RecordingTimer } from "@/components/presentation/recording-timer";
import { SlideCounter } from "@/components/presentation/slide-counter";
import type { PresenterViewProps } from "@/components/types";

export function PresenterView({
  canvasRef,
  slide,
  totalSlides,
  elapsedMs,
  targetMs,
  recording,
  onStart,
  onStop,
  onPrevious,
  onNext,
}: PresenterViewProps) {
  return (
    <section
      aria-label="Sesi presentasi"
      className="fixed inset-0 z-40 flex flex-col justify-between overflow-x-hidden bg-[#1b2234] text-white"
    >
      {/* Header: logo & akhiri sesi */}
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <span className="inline-flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-white">
          <Image src="/logo.png" alt="" width={36} height={36} className="rounded-[9px]" />
          nalara
        </span>
        {recording && <span role="status" className="text-base font-semibold text-white/90">Sedang merekam.</span>}
      </div>

      {/* Baris atas: penghitung slide & status rekaman */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3 sm:px-8">
        <SlideCounter slide={slide} totalSlides={totalSlides} />
        <RecordingTimer recording={recording} elapsedMs={elapsedMs} targetMs={targetMs} />
      </div>

      {/* Area slide utama */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-3 sm:px-8">
        <div className="flex w-full max-w-6xl items-center justify-center">
          {/* Lebar mengikuti layar, tinggi dibatasi agar tombol kontrol tetap terlihat; rasio slide terjaga. */}
          <canvas
            ref={canvasRef}
            className="block h-auto max-h-[calc(100dvh-230px)] w-auto max-w-full rounded-2xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            aria-label={`Slide ${slide} dari ${totalSlides}`}
          />
        </div>
      </div>

      {/* Bilah kontrol mengambang & bilah progres waktu */}
      <div className="flex flex-col gap-3">
        <div className="px-4 pb-1 sm:px-8">
          <PresentationControlBar
            slide={slide}
            totalSlides={totalSlides}
            recording={recording}
            onPrevious={onPrevious}
            onNext={onNext}
            onStart={onStart}
            onRequestFinish={onStop}
          />
        </div>

        <PresentationTimeProgress elapsedMs={elapsedMs} targetMs={targetMs} />
      </div>
    </section>
  );
}
