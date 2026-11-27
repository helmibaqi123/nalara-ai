"use client";

import { ExaminerOrb, type OrbMood } from "@/components/qa/examiner-orb";
import type { MicTestViewProps } from "@/components/types";

export type AudioLevelCategory = "none" | "low" | "ok" | "high";

export type MicErrorKind =
  | "unsupported"
  | "permission_denied"
  | "device_missing"
  | "device_busy"
  | "device_disconnected";

export type MicSessionMeta = {
  durationMinutes: number;
  roleLabel: string;
  slideCount: number;
};

type ExtendedMicTestViewProps = MicTestViewProps & {
  /** Tidak dipakai lagi di tampilan; tetap diterima agar pemanggil lama tidak rusak. */
  bands?: number[];
  levelCategory?: AudioLevelCategory;
  requesting?: boolean;
  errorKind?: MicErrorKind | null;
  sessionMeta?: MicSessionMeta;
  onRetest?: () => void;
  onReload?: () => void;
};

const ERROR_COPY: Record<MicErrorKind, { title: string; body: string; action: "reload" | "retry" | null }> = {
  permission_denied: {
    title: "Mic belum diizinkan.",
    body: "Klik ikon gembok di samping alamat situs, izinkan mikrofon, lalu muat ulang.",
    action: "reload",
  },
  unsupported: {
    title: "Browser ini belum bisa merekam.",
    body: "Pakai Chrome atau Edge terbaru di laptop.",
    action: null,
  },
  device_missing: {
    title: "Mikrofon nggak ditemukan.",
    body: "Sambungkan mikrofon atau headset, lalu coba lagi.",
    action: "retry",
  },
  device_busy: {
    title: "Mikrofon lagi dipakai aplikasi lain.",
    body: "Tutup aplikasi yang memakai mikrofon, lalu coba lagi.",
    action: "retry",
  },
  device_disconnected: {
    title: "Koneksi mikrofon terputus.",
    body: "Sambungkan lagi mikrofonnya, lalu uji ulang.",
    action: "retry",
  },
};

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
  "animate-fade-up flex w-full max-w-xl flex-col items-center rounded-[28px] bg-white px-6 py-9 text-center shadow-[0_8px_24px_rgba(30,36,51,0.08)] sm:px-12 sm:py-12";
const PRIMARY =
  "inline-flex min-h-[52px] items-center justify-center rounded-full bg-navy px-7 text-base font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:bg-disabled";

function Banner({ tone, children }: { tone: "warn" | "danger"; children: string }) {
  return (
    <div
      role="status"
      className={`flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left text-sm font-medium text-ink ${
        tone === "warn" ? "bg-[#F8ECD6]" : "bg-[#F7E0DE]"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={`size-5 shrink-0 ${tone === "warn" ? "text-[#8A5A00]" : "text-[#B3261E]"}`}
      >
        <path d="M12 4 3 20h18L12 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <span>{children}</span>
    </div>
  );
}

export function MicTestView({
  status,
  level,
  error,
  onStart,
  onContinue,
  levelCategory,
  requesting = false,
  errorKind = null,
  sessionMeta,
  onRetest,
  onReload,
}: ExtendedMicTestViewProps) {
  const category: AudioLevelCategory =
    levelCategory ?? (status === "detected" ? (level < 0.22 ? "low" : level > 0.85 ? "high" : "ok") : "none");

  if (errorKind) {
    const copy = ERROR_COPY[errorKind];
    const action = copy.action === "reload" ? onReload : copy.action === "retry" ? (onRetest ?? onStart) : undefined;
    return (
      <section aria-labelledby="mic-check-heading" className={CARD}>
        <h1
          id="mic-check-heading"
          className="font-display text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-[2.5rem] sm:leading-[1.1]"
        >
          {copy.title}
        </h1>
        <ExaminerOrb mood="off" size="sm" />
        <p className="text-sm font-semibold text-ink">Mic mati</p>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted">{error ?? copy.body}</p>
        {action && (
          <button type="button" onClick={action} className={`${PRIMARY} mt-6`}>
            {copy.action === "reload" ? "Muat ulang" : "Coba lagi"}
          </button>
        )}
      </section>
    );
  }

  const idle = status === "idle";
  const hasVoice = status === "detected" && category !== "none";

  const mood: OrbMood = category === "low" && hasVoice ? "quiet" : hasVoice ? "listening" : "ready";
  const label =
    !hasVoice ? "Siap. Coba bicara." : category === "low" ? "Suara pelan" : category === "high" ? "Suara terlalu keras" : "Mendengarkan...";

  const metaLine = sessionMeta
    ? `${sessionMeta.durationMinutes} menit · ${sessionMeta.roleLabel} · ${sessionMeta.slideCount} slide`
    : null;

  const litBars = Math.round(Math.min(1, Math.max(0, level)) * BAR_COUNT);
  const litColor = METER.find((m) => m.key === category)?.on ?? "bg-[#2F6B3A]";

  return (
    <section aria-labelledby="mic-check-heading" className={CARD}>
      <h1
        id="mic-check-heading"
        className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.5rem]"
      >
        Cek suara dulu.
      </h1>

      <ExaminerOrb mood={mood} micLevel={level} size="sm" />
      <p role="status" aria-live="polite" className="text-sm font-semibold text-ink">
        {label}
      </p>

      <p className="mt-4 text-base text-muted">Coba bilang: &ldquo;Selamat pagi, saya siap presentasi.&rdquo;</p>

      <div className="mt-4 flex w-full flex-col gap-4">
        {hasVoice && category === "low" && (
          <Banner tone="warn">Suaramu terlalu pelan. Dekatkan mic atau pakai headset.</Banner>
        )}
        {hasVoice && category === "high" && (
          <Banner tone="danger">Suaramu terlalu keras. Coba jauhkan mic sedikit.</Banner>
        )}
        {error && <Banner tone="danger">{error}</Banner>}

        {idle ? (
          <p className="text-xs leading-relaxed text-muted">
            Cek suara berjalan di browsermu saja. Suara uji nggak direkam atau diunggah.
          </p>
        ) : (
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

        {hasVoice && category === "ok" && (
          <span className="self-center rounded-full bg-[#E3EFE3] px-4 py-1.5 text-sm font-semibold text-[#2F6B3A]">
            Suaramu kedengeran jelas
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
        {idle ? (
          <button type="button" onClick={onStart} disabled={requesting} aria-busy={requesting} className={PRIMARY}>
            {requesting ? "Menunggu izin mikrofon..." : "Aktifkan mikrofon"}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onRetest ?? onStart}
              className="inline-flex min-h-11 items-center rounded-full px-3 text-base font-semibold text-navy transition hover:bg-cream"
            >
              Uji lagi
            </button>
            <button type="button" onClick={onContinue} disabled={status !== "detected"} className={PRIMARY}>
              Mulai presentasi
            </button>
          </>
        )}
      </div>

      {metaLine && <p className="mt-5 text-sm text-muted">{metaLine}</p>}
    </section>
  );
}
