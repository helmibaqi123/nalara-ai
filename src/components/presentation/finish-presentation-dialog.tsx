"use client";

import { useEffect, useId } from "react";

type FinishPresentationDialogProps = {
  open: boolean;
  onContinuePresenting: () => void;
  onConfirmFinish: () => void;
};

export function FinishPresentationDialog({
  open,
  onContinuePresenting,
  onConfirmFinish,
}: FinishPresentationDialogProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onContinuePresenting();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onContinuePresenting, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onContinuePresenting}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up w-full max-w-md rounded-[1.5rem] border border-warm-border bg-white p-6 text-ink shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
      >
        <h2 id={titleId} className="font-display text-xl font-extrabold text-ink">
          Sudah selesai presentasi?
        </h2>
        <p id={descId} className="mt-2 text-sm leading-relaxed text-muted">
          Rekaman presentasimu akan diproses sebelum masuk ke sesi tanya jawab.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onContinuePresenting}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-warm-border bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Lanjut presentasi
          </button>

          <button
            type="button"
            onClick={onConfirmFinish}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Selesai presentasi
          </button>
        </div>
      </div>
    </div>
  );
}
