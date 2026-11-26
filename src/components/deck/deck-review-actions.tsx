"use client";

import type { Relevance } from "@/components/types";

type DeckReviewActionsProps = {
  relevance: Relevance | null;
  busy?: boolean;
  error?: string | null;
  onReplaceDeck: () => void;
  onContinue: () => void;
};

export function DeckReviewActions({
  relevance,
  busy = false,
  error = null,
  onReplaceDeck,
  onContinue,
}: DeckReviewActionsProps) {
  const isUnsuitable = relevance === "tidak";

  return (
    <div className="flex flex-col gap-4">
      {isUnsuitable && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-[#faf0c2] px-5 py-4 text-sm leading-relaxed text-ink"
        >
          <p className="font-semibold">Deck terdeteksi belum sesuai dengan topik atau acara yang dipilih.</p>
          <p className="mt-1 text-xs text-ink/80">
            Kamu disarankan mengganti deck terlebih dahulu, atau tetap lanjut jika yakin ingin
            berlatih dengan deck ini.
          </p>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {isUnsuitable ? (
          <>
            <button
              type="button"
              onClick={onReplaceDeck}
              disabled={busy}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.2)] transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-60"
            >
              Ganti deck
            </button>
            <button
              type="button"
              onClick={onContinue}
              disabled={busy}
              aria-busy={busy}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-navy bg-white px-6 py-2.5 text-sm font-semibold text-navy transition duration-150 hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? "Memproses..." : "Tetap lanjut"}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onContinue}
              disabled={busy}
              aria-busy={busy}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.2)] transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? "Memproses..." : "Lanjut ke cek suara"}
            </button>
            <button
              type="button"
              onClick={onReplaceDeck}
              disabled={busy}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-navy transition duration-150 hover:bg-warm-border/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
            >
              Ganti deck
            </button>
          </>
        )}
      </div>
    </div>
  );
}
