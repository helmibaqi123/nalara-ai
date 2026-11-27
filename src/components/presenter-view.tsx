"use client";

import Image from "next/image";

import { FinishPresentationDialog } from "@/components/presentation/finish-presentation-dialog";
import { PresentationControlBar } from "@/components/presentation/presentation-control-bar";
import { PresentationTimeProgress } from "@/components/presentation/presentation-time-progress";
import { RecordingTimer } from "@/components/presentation/recording-timer";
import { SlideCounter } from "@/components/presentation/slide-counter";
import type { PresenterViewProps } from "@/components/types";

type ExtendedPresenterViewProps = PresenterViewProps & {
  micLevel?: number;
  micDisconnected?: boolean;
  slideLoading?: boolean;
  slideError?: string | null;
  recordingError?: string | null;
  maxReached?: boolean;
  confirmOpen?: boolean;
  onConfirmOpenChange?: (open: boolean) => void;
  onRetrySlide?: () => void;
  /** Detik diam terakhir; tampilkan pengingat lembut kalau >= 8. */
  silenceSec?: number | null;
};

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
  micLevel = 0,
  micDisconnected = false,
  slideLoading = false,
  slideError = null,
  recordingError = null,
  maxReached = false,
  confirmOpen = false,
  onConfirmOpenChange,
  onRetrySlide,
  silenceSec = null,
}: ExtendedPresenterViewProps) {
  function handleRequestFinish() {
    if (onConfirmOpenChange) {
      onConfirmOpenChange(true);
    } else {
      onStop();
    }
  }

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
        <RecordingTimer
          recording={recording}
          elapsedMs={elapsedMs}
          targetMs={targetMs}
          maxReached={maxReached}
        />
      </div>

      {/* Area slide utama */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-3 sm:px-8">
        {recordingError && (
          <div
            role="alert"
            className="w-full max-w-3xl rounded-xl border border-red-400/40 bg-red-950/75 px-4 py-2.5 text-center text-xs font-medium text-red-100"
          >
            {recordingError}
          </div>
        )}

        <div className="relative flex w-full max-w-6xl items-center justify-center">
          {/* Lebar mengikuti layar, tinggi dibatasi agar tombol kontrol tetap terlihat; rasio slide terjaga. */}
          <canvas
            ref={canvasRef}
            className="block h-auto max-h-[calc(100dvh-230px)] w-auto max-w-full rounded-2xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            aria-label={`Slide ${slide} dari ${totalSlides}`}
          />

          {slideLoading && (
            <div
              role="status"
              className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm font-medium text-ink"
            >
              Memuat slide {slide}...
            </div>
          )}

          {slideError && (
            <div
              role="alert"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white p-6 text-center text-ink"
            >
              <p className="text-sm font-medium text-red-800">{slideError}</p>
              {onRetrySlide && (
                <button
                  type="button"
                  onClick={onRetrySlide}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-xs font-semibold text-white"
                >
                  Muat ulang slide
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bilah kontrol mengambang & bilah progres waktu */}
      <div className="flex flex-col gap-3">
        <div className="relative px-4 pb-1 sm:px-8">
          {silenceSec !== null && silenceSec >= 8 && (
            <p
              role="status"
              className="absolute -top-12 left-1/2 -translate-x-1/2 rounded-full bg-[#2A3245] px-5 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-lg"
            >
              Kamu diam {silenceSec} detik. Lanjut aja, nggak apa-apa.
            </p>
          )}
          <PresentationControlBar
            slide={slide}
            totalSlides={totalSlides}
            recording={recording}
            micLevel={micLevel}
            micDisconnected={micDisconnected}
            onPrevious={onPrevious}
            onNext={onNext}
            onStart={onStart}
            onRequestFinish={handleRequestFinish}
          />
        </div>

        <PresentationTimeProgress elapsedMs={elapsedMs} targetMs={targetMs} />
      </div>

      <FinishPresentationDialog
        open={confirmOpen}
        onContinuePresenting={() => onConfirmOpenChange?.(false)}
        onConfirmFinish={() => {
          onConfirmOpenChange?.(false);
          onStop();
        }}
      />
    </section>
  );
}
