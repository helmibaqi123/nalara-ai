"use client";

import { AudioLevelIndicator, type AudioLevelCategory } from "@/components/mic/audio-level-indicator";
import { LiveAudioWaveform } from "@/components/mic/live-audio-waveform";
import { MicrophoneErrorState, type MicErrorKind } from "@/components/mic/microphone-error-state";
import type { MicTestViewProps } from "@/components/types";

export type MicSessionMeta = {
  durationMinutes: number;
  roleLabel: string;
  slideCount: number;
};

type ExtendedMicTestViewProps = MicTestViewProps & {
  bands?: number[];
  levelCategory?: AudioLevelCategory;
  requesting?: boolean;
  errorKind?: MicErrorKind | null;
  sessionMeta?: MicSessionMeta;
  onRetest?: () => void;
  onReload?: () => void;
};

function WarningIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0 text-amber-800">
      <path
        d="M10 3.2 2.6 16.2h14.8L10 3.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M10 8.2v3.6M10 14.1h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function MicTestView({
  status,
  level,
  error,
  onStart,
  onContinue,
  bands,
  levelCategory,
  requesting = false,
  errorKind = null,
  sessionMeta,
  onRetest,
  onReload,
}: ExtendedMicTestViewProps) {
  const effectiveCategory: AudioLevelCategory =
    levelCategory ?? (status === "detected" ? (level < 0.22 ? "low" : level > 0.85 ? "high" : "ok") : "none");

  const metaLine = sessionMeta
    ? `${sessionMeta.durationMinutes} menit · ${sessionMeta.roleLabel} · ${sessionMeta.slideCount} slide`
    : null;

  if (errorKind) {
    return (
      <div className="animate-fade-up w-full max-w-lg rounded-[1.5rem] border border-warm-border bg-white p-7 shadow-[0_12px_36px_rgba(32,37,52,0.06)] sm:p-10">
        <MicrophoneErrorState
          kind={errorKind}
          customMessage={error}
          onRetry={onRetest ?? onStart}
          onReload={onReload}
        />
      </div>
    );
  }

  return (
    <section
      aria-labelledby="mic-check-heading"
      className="animate-fade-up flex w-full max-w-lg flex-col items-center gap-6 rounded-[1.5rem] border border-warm-border bg-white p-7 text-center shadow-[0_12px_36px_rgba(32,37,52,0.06)] sm:p-10"
    >
      <header className="flex flex-col gap-2">
        <h1
          id="mic-check-heading"
          className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.1rem]"
        >
          Cek suara dulu.
        </h1>
        <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
          Coba bilang: &ldquo;Selamat pagi, saya siap presentasi.&rdquo;
        </p>
      </header>

      {/* State awal sebelum mikrofon diaktifkan */}
      {status === "idle" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="rounded-2xl border border-warm-border/80 bg-cream/65 px-4 py-3 text-xs leading-relaxed text-muted">
            Pemeriksaan mikrofon berjalan lokal di browsermu. Suara uji tidak direkam atau diunggah.
          </div>

          {error && (
            <p role="alert" className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={onStart}
            disabled={requesting}
            aria-busy={requesting}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-navy px-7 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.2)] transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-70"
          >
            {requesting ? "Menunggu izin mikrofon..." : "Aktifkan mikrofon"}
          </button>
        </div>
      )}

      {/* State aktif mendengar / terdeteksi */}
      {status !== "idle" && (
        <div className="flex w-full flex-col items-center gap-5">
          {effectiveCategory === "low" && status === "detected" && (
            <div
              role="status"
              className="flex w-full items-center gap-2.5 rounded-2xl border border-amber-200 bg-[#faf0c2] px-4 py-3 text-left text-xs font-medium text-ink sm:text-[13px]"
            >
              <WarningIcon />
              <span>Suaramu terlalu pelan. Dekatkan mic atau pakai headset.</span>
            </div>
          )}

          {effectiveCategory === "high" && status === "detected" && (
            <div
              role="status"
              className="flex w-full items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-left text-xs font-medium text-red-900 sm:text-[13px]"
            >
              <WarningIcon />
              <span>Suaramu terlalu keras. Coba jauhkan mikrofon sedikit.</span>
            </div>
          )}

          <LiveAudioWaveform level={level} bands={bands} active />

          <AudioLevelIndicator category={effectiveCategory} />

          <p role="status" aria-live="polite" className="text-xs font-medium text-muted">
            {status === "detected"
              ? "Suara terdeteksi dan mikrofon siap dipakai."
              : "Mendengarkan suaramu... Pastikan mikrofon tidak dibisukan, lalu ucapkan kalimat di atas."}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRetest ?? onStart}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 py-2 text-sm font-semibold text-navy transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Uji lagi
            </button>

            <button
              type="button"
              onClick={onContinue}
              disabled={status !== "detected"}
              className={`inline-flex min-h-12 items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold text-white transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                status === "detected"
                  ? "cursor-pointer bg-navy shadow-[0_6px_18px_rgba(59,81,131,0.2)] hover:bg-navy-dark"
                  : "cursor-not-allowed bg-disabled"
              }`}
            >
              Mulai presentasi
            </button>
          </div>
        </div>
      )}

      {metaLine && <p className="text-xs text-muted">{metaLine}</p>}
    </section>
  );
}
