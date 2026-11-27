"use client";

import Link from "next/link";
import { useState } from "react";

type SessionHeaderProps = {
  onEndSession?: () => void;
};

export function SessionHeader({ onEndSession }: SessionHeaderProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <header className="w-full px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md font-display text-lg font-extrabold tracking-tight text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
            aria-label="AI Penguji, kembali ke dashboard"
          >
            <span>AI Penguji</span>
            <span aria-hidden="true" className="inline-block size-2 translate-y-0.5 rounded-full bg-butter" />
          </Link>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-3.5 py-2 text-sm font-medium text-muted transition hover:bg-warm-border/40 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Akhiri sesi
          </button>
        </div>
      </header>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="end-session-title"
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up w-full max-w-md rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_20px_50px_rgba(25,38,64,0.2)]"
          >
            <h2 id="end-session-title" className="font-display text-xl font-extrabold text-ink">
              Akhiri sesi latihan?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Mikrofon akan dimatikan dan kamu akan kembali ke dashboard. Sesi yang belum selesai
              tetap tersimpan di riwayat.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-warm-border bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                Batal
              </button>
              {onEndSession ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmOpen(false);
                    onEndSession();
                  }}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  Akhiri sesi
                </button>
              ) : (
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  Akhiri sesi
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
