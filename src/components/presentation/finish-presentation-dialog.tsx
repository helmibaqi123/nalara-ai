"use client";

import { useEffect, useId } from "react";

type FinishPresentationDialogProps = {
  open: boolean;
  onContinuePresenting: () => void;
  onConfirmFinish: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  /** true = tombol konfirmasi merah (mis. akhiri sesi tanpa dinilai). */
  danger?: boolean;
};

export function FinishPresentationDialog({
  open,
  onContinuePresenting,
  onConfirmFinish,
  title = "Sudah selesai presentasi?",
  description = "Rekaman presentasimu akan diproses sebelum masuk ke sesi tanya jawab.",
  confirmLabel = "Selesai presentasi",
  danger = false,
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
        className="animate-fade-up w-full max-w-lg rounded-[28px] bg-white p-8 text-ink shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
      >
        <h2 id={titleId} className="font-display text-3xl font-extrabold tracking-tight text-ink">
          {title}
        </h2>
        <p id={descId} className="mt-3 text-base leading-relaxed text-muted">
          {description}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onConfirmFinish}
            className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-7 text-base font-semibold text-white transition ${
              danger ? "bg-[#B3261E] hover:bg-[#9c2218]" : "bg-navy hover:bg-navy-dark"
            }`}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onContinuePresenting}
            className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-7 text-base font-semibold transition ${
              danger ? "bg-navy text-white hover:bg-navy-dark" : "border-[1.5px] border-warm-border text-ink hover:bg-cream"
            }`}
          >
            Lanjut presentasi
          </button>
        </div>
      </div>
    </div>
  );
}
