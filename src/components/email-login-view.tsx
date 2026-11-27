"use client";

import Link from "next/link";
import { useId, type FormEvent } from "react";

import { StepIndicator } from "@/components/auth-split-layout";

export type EmailLoginViewProps = {
  email: string;
  sentTo: string | null;
  busy: boolean;
  error: string | null;
  onEmailChange: (value: string) => void;
  onSubmit: () => void;
  onResend: () => void;
  onReset: () => void;
};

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

export function EmailLoginView({
  email,
  sentTo,
  busy,
  error,
  onEmailChange,
  onSubmit,
  onResend,
  onReset,
}: EmailLoginViewProps) {
  const emailId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    onSubmit();
  }

  if (sentTo) {
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <StepIndicator step={1} />
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Cek email kamu.
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            Link masuk sudah dikirim ke{" "}
            <span className="font-semibold break-all text-ink">{sentTo}</span>. Berlaku 1 jam.
          </p>
        </header>

        <div className="rounded-2xl border border-warm-border bg-white px-4 py-3.5 text-sm leading-relaxed text-muted shadow-[0_2px_10px_rgba(26,34,56,0.03)]">
          Buka email tersebut lalu klik tautan masuk yang tersedia. Jika belum terlihat, periksa folder spam atau promosi.
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onResend}
            disabled={busy}
            aria-busy={busy}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(51,70,116,0.2)] transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-70"
          >
            {busy ? (
              <>
                <Spinner />
                <span>Mengirim ulang...</span>
              </>
            ) : (
              <span>Kirim ulang</span>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={busy}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-warm-border/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
          >
            Ganti email
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <header className="flex flex-col gap-3">
          <StepIndicator step={1} />
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Masuk dulu, yuk.
        </h1>
        <p className="text-base leading-relaxed text-muted sm:text-lg">
          Kami kirim link ke email kamu, nggak perlu kata sandi.
        </p>
      </header>

      <div className="flex flex-col gap-2">
        <label htmlFor={emailId} className="text-sm font-semibold text-ink">
          Email
        </label>
        <input
          id={emailId}
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          disabled={busy}
          placeholder="nama@kampus.ac.id"
          className="min-h-14 w-full rounded-2xl border-[1.5px] border-warm-border bg-white px-5 py-3 text-base text-ink placeholder:text-muted/60 shadow-[0_2px_8px_rgba(26,34,56,0.02)] transition focus:border-navy focus:outline-2 focus:outline-offset-0 focus:outline-navy/20 disabled:opacity-60"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="mt-0.5 size-4 shrink-0 text-red-700"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
              clipRule="evenodd"
            />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-base font-semibold text-white shadow-[0_6px_18px_rgba(51,70,116,0.2)] transition duration-150 hover:bg-navy-dark active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-70"
      >
        {busy ? (
          <>
            <Spinner />
            <span>Mengirim link masuk...</span>
          </>
        ) : (
          <span>Kirim link masuk</span>
        )}
      </button>

      <p className="text-xs leading-relaxed text-muted">
        Dengan masuk, kamu dapat membaca bagaimana datamu dikelola di{" "}
        <Link
          href="/kebijakan-privasi"
          className="font-semibold text-navy underline underline-offset-4 transition hover:text-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Kebijakan privasi
        </Link>
        .
      </p>
    </form>
  );
}
