"use client";

import { Spinner } from "@/components/loading";
import { ExaminerOrb, type OrbMood } from "@/components/qa/examiner-orb";
import type { MicTestViewProps } from "@/components/types";

// Kategori level dihitung dari `level` (kontrak §4); pesan error datang dari props `error`.
type AudioLevelCategory = "none" | "low" | "ok" | "high";

const METER = [
  { key: "low", label: "Pelan", on: "bg-[#8A5A00]", text: "text-[#8A5A00]", align: "text-left" },
  { key: "ok", label: "Pas", on: "bg-[#2F6B3A]", text: "text-[#2F6B3A]", align: "text-center" },
  { key: "high", label: "Terlalu keras", on: "bg-[#B3261E]", text: "text-[#B3261E]", align: "text-right" },
] as const;

// Siluet gelombang statis supaya meter terlihat seperti suara, bukan garis rata.
// Ditulis tetap (bukan Math.sin) agar hasil server & browser sama persis (hindari hydration mismatch).
const WAVE = [0.35, 0.5, 0.7, 0.55, 0.8, 1, 0.75, 0.9, 0.6, 0.45, 0.65, 0.85];
const BAR_SHAPE = [...WAVE, ...[...WAVE].reverse(), ...WAVE];
const BAR_COUNT = BAR_SHAPE.length;

const CARD =
  "animate-fade-up flex w-full max-w-xl flex-col items-center rounded-[24px] bg-white px-6 py-8 text-center shadow-[0_8px_24px_rgba(30,36,51,0.08)] sm:px-10 sm:py-10";
const PRIMARY =
  "press inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-7 text-base font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:bg-disabled";

function ErrorBanner({ children }: { children: string }) {
  return (
    <div
      role="alert"
      className="flex w-full items-center gap-3 rounded-[20px] bg-[#F7E0DE] px-4 py-3 text-left text-sm font-medium text-ink"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-[#B3261E]">
        <path d="M12 4 3 20h18L12 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <span>{children}</span>
    </div>
  );
}

const WARNINGS = {
  low: { text: "Suaramu terlalu pelan. Dekatkan mic atau pakai headset.", tone: "bg-[#F8ECD6]" },
  high: { text: "Suaramu terlalu keras. Coba jauhkan mic sedikit.", tone: "bg-[#F7E0DE]" },
} as const;

export function MicTestView({ status, level, starting = false, warning = null, error, onStart, onContinue }: MicTestViewProps) {
  const category: AudioLevelCategory =
    status === "detected" ? (level < 0.22 ? "low" : level > 0.85 ? "high" : "ok") : "none";

  const idle = status === "idle";
  const hasVoice = status === "detected" && category !== "none";

  const mood: OrbMood = category === "low" && hasVoice ? "quiet" : hasVoice ? "listening" : "ready";
  const label = idle ? null : status === "detected" ? "Suara terdeteksi." : "Belum ada suara yang cukup keras.";

  const litBars = Math.round(Math.min(1, Math.max(0, level)) * BAR_COUNT);
  const litColor = METER.find((m) => m.key === category)?.on ?? "bg-[#2F6B3A]";

  return (
    <section aria-labelledby="mic-check-heading" className={CARD}>
      <h1
        id="mic-check-heading"
        className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
      >
        Tes mikrofon
      </h1>

      <ExaminerOrb mood={mood} micLevel={level} size="sm" />
      {label && (
        <p role="status" aria-live="polite" className="text-sm font-semibold text-ink">
          {label}
        </p>
      )}

      {!idle && <p className="mt-4 text-base text-muted">Ucapkan satu kalimat. Batang di bawah harus bergerak.</p>}

      <div className="mt-4 flex w-full flex-col gap-4">
        {error && <ErrorBanner>{error}</ErrorBanner>}

        {idle ? null : (
          <div aria-hidden="true">
            {/* Meter ala mic test Discord: bar menyala dari kiri sesuai level. */}
            <div className="flex h-10 items-center justify-between px-1">
              {BAR_SHAPE.map((h, i) => {
                const lit = i < litBars;
                return (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-[background-color,transform] duration-100 ease-out ${
                      lit ? litColor : "bg-warm-border"
                    }`}
                    style={{
                      height: `${h * 100}%`,
                      transform: `scaleY(${lit ? 0.75 + level * 0.35 : 0.6})`,
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-2.5 grid grid-cols-3 px-1 text-sm">
              {METER.map((m) => (
                <span
                  key={m.key}
                  className={`${m.align} ${hasVoice && category === m.key ? `font-semibold ${m.text}` : "text-muted"}`}
                >
                  {m.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tinggi dicadangkan agar tombol tidak bergeser saat peringatan muncul. */}
        {!idle && (
          <div role="status" aria-live="polite" className="min-h-16">
            {status === "detected" && warning && (
              <p className={`rounded-[20px] px-4 py-3 text-sm font-medium text-ink ${WARNINGS[warning].tone}`}>
                {WARNINGS[warning].text}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
        {idle ? (
          <button
            type="button"
            onClick={onStart}
            disabled={starting}
            aria-busy={starting}
            className={`${PRIMARY} gap-2`}
          >
            {starting && <Spinner size="sm" />}
            <span>{starting ? "Menyiapkan mikrofon..." : "Aktifkan mikrofon"}</span>
          </button>
        ) : (
          <button type="button" onClick={onContinue} disabled={status !== "detected"} className={PRIMARY}>
            Lanjut ke presentasi
          </button>
        )}
      </div>
    </section>
  );
}
