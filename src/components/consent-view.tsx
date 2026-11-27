"use client";

import Link from "next/link";
import type { FormEvent } from "react";

import { StepIndicator } from "@/components/auth-split-layout";
import type { ConsentViewProps } from "@/components/types";

function DeckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-rust">
      <path
        d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-rust">
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TranscriptIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-rust">
      <path
        d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 13h6M9 17h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5 text-white">
      <path
        d="M3.5 8.2L6.5 11.2L12.5 5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4 shrink-0 animate-spin">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const DATA_CARDS = [
  {
    id: "deck",
    title: "Deck PDF",
    description: "File PDF asli diproses secara lokal di browser kamu dan tidak diunggah ke server.",
    icon: DeckIcon,
  },
  {
    id: "voice",
    title: "Rekaman suara",
    description: "Diproses sementara untuk transkripsi, lalu dihapus dari penyimpanan aplikasi setelah transkripsi berhasil.",
    icon: MicIcon,
  },
  {
    id: "transcript",
    title: "Transkrip & skor",
    description: "Disimpan di akunmu sampai kamu menghapus sesi latihan atau menghapus akun.",
    icon: TranscriptIcon,
  },
] as const;

export function ConsentView({
  text,
  ageChecked,
  dataChecked,
  busy,
  error,
  onAgeChange,
  onDataChange,
  onSubmit,
}: ConsentViewProps) {
  const canContinue = ageChecked && dataChecked && !busy;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue) return;
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <header className="flex flex-col gap-3">
        <StepIndicator step={2} total={2} />
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Sebelum mulai
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          Pahami bagaimana materimu diproses selama latihan bersama Nalara.
        </p>
      </header>

      {/* Tiga kartu ringkasan penanganan data */}
      <ul aria-label="Ringkasan pemrosesan data" className="flex flex-col gap-2.5">
        {DATA_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <li
              key={card.id}
              className="flex items-start gap-3.5 rounded-[24px] bg-white px-5 py-4 text-base"
            >
              <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-rust-soft">
                <Icon />
              </span>
              <p className="text-sm leading-relaxed text-ink">
                <strong className="font-semibold text-ink">{card.title}</strong>
                <span className="text-muted"> — {card.description}</span>
              </p>
            </li>
          );
        })}
      </ul>

      {/* Pengungkapan lengkap pemrosesan data pihak ketiga sesuai PRD */}
      <div className="rounded-2xl border border-warm-border bg-white/75 px-4 py-3.5 text-xs leading-relaxed text-muted sm:text-[13px]">
        <p className="mb-1 font-semibold text-ink">Ketentuan pemrosesan AI pihak ketiga</p>
        <p>{text}</p>
      </div>

      {/* Dua checkbox wajib */}
      <div className="flex flex-col gap-2.5 pt-0.5">
        <label className="group flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-1 py-1.5 select-none">
          <input
            type="checkbox"
            checked={ageChecked}
            onChange={(e) => onAgeChange(e.target.checked)}
            disabled={busy}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md border transition duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy ${
              ageChecked
                ? "border-navy bg-navy"
                : "border-warm-border bg-white group-hover:border-navy/50"
            }`}
          >
            {ageChecked && <CheckIcon />}
          </span>
          <span className="text-sm leading-snug text-ink">Saya berusia 18 tahun atau lebih.</span>
        </label>

        <label className="group flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-1 py-1.5 select-none">
          <input
            type="checkbox"
            checked={dataChecked}
            onChange={(e) => onDataChange(e.target.checked)}
            disabled={busy}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md border transition duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy ${
              dataChecked
                ? "border-navy bg-navy"
                : "border-warm-border bg-white group-hover:border-navy/50"
            }`}
          >
            {dataChecked && <CheckIcon />}
          </span>
          <span className="text-sm leading-snug text-ink">
            Saya setuju teks slide dan rekaman suara saya diproses oleh layanan AI pihak ketiga (Groq dan Google Gemini) sesuai ketentuan di atas.
          </span>
        </label>
      </div>

      <div className="flex items-center">
        <Link
          href="/kebijakan-privasi"
          className="inline-flex min-h-11 items-center rounded-md px-1 text-sm font-semibold text-navy underline-offset-4 transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Baca kebijakan privasi
        </Link>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canContinue}
        aria-busy={busy}
        className={`inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold text-white transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
          canContinue
            ? "cursor-pointer bg-navy shadow-[0_6px_18px_rgba(51,70,116,0.2)] hover:bg-navy-dark active:scale-[0.99]"
            : "cursor-not-allowed bg-disabled text-white/95"
        }`}
      >
        {busy ? (
          <>
            <Spinner />
            <span>Menyimpan...</span>
          </>
        ) : (
          <span>Lanjut</span>
        )}
      </button>
    </form>
  );
}
