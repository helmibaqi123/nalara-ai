"use client";

import { useEffect, useId } from "react";

type DeleteSessionDialogProps = {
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

export function DeleteSessionDialog({
  open,
  busy,
  error,
  onCancel,
  onConfirm,
}: DeleteSessionDialogProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onCancel, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(event) => event.stopPropagation()}
        className="animate-fade-up w-full max-w-md rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_20px_50px_rgba(25,38,64,0.2)]"
      >
        <h2 id={titleId} className="font-display text-xl font-extrabold text-ink">
          Hapus riwayat ini?
        </h2>

        <p id={descId} className="mt-2 text-sm leading-relaxed text-muted">
          Riwayat latihan, transkrip, skor, dan laporan sesi ini akan dihapus. Tindakan ini tidak
          dapat dibatalkan.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-warm-border bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            aria-busy={busy}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-wait disabled:opacity-70"
          >
            {busy ? (
              <>
                <Spinner />
                <span>Menghapus...</span>
              </>
            ) : (
              <span>Hapus sesi</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
