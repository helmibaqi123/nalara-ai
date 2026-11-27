"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

type DeleteAccountDialogProps = {
  open: boolean;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4 shrink-0 animate-spin">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function DeleteAccountDialog({
  open,
  busy,
  error,
  onCancel,
  onConfirm,
}: DeleteAccountDialogProps) {
  const [confirmation, setConfirmation] = useState("");
  const titleId = useId();
  const descId = useId();
  const inputId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const canConfirm = confirmation === "HAPUS" && !busy;

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onCancel();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [busy, onCancel, open]);

  if (!open) return null;

  function handleClose() {
    if (busy) return;
    setConfirmation("");
    onCancel();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canConfirm) return;
    onConfirm();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(event) => event.stopPropagation()}
        className="animate-fade-up w-full max-w-md rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_20px_50px_rgba(25,38,64,0.22)] sm:p-7"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h2 id={titleId} className="font-display text-2xl font-extrabold text-ink">
              Hapus akun?
            </h2>
            <p id={descId} className="text-sm leading-relaxed text-muted">
              Menghapus akun, semua sesi latihan, transkrip, skor, dan laporan. Tindakan ini tidak
              dapat dibatalkan.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-sm font-semibold text-ink">
              Ketik HAPUS untuk konfirmasi
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              disabled={busy}
              placeholder="Ketik HAPUS"
              className="min-h-12 w-full rounded-xl border border-warm-border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted/65 transition focus:border-navy focus:outline-2 focus:outline-offset-0 focus:outline-navy/20 disabled:opacity-60"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-navy transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={!canConfirm}
              aria-busy={busy}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 ${
                canConfirm
                  ? "cursor-pointer bg-red-700 hover:bg-red-800"
                  : "cursor-not-allowed bg-red-300 text-white"
              }`}
            >
              {busy ? (
                <>
                  <Spinner />
                  <span>Menghapus...</span>
                </>
              ) : (
                <>
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0">
                    <path
                      d="M4.5 6h11M8 6V4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V6m2.5 0-.6 9.2a1.5 1.5 0 0 1-1.5 1.3H7.6a1.5 1.5 0 0 1-1.5-1.3L5.5 6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Hapus akun</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
