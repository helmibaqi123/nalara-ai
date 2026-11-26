"use client";

export type DeckStageStatus = "pending" | "processing" | "completed" | "failed";

export type DeckAnalysisStage = {
  id: "read" | "metrics" | "ai";
  label: string;
  status: DeckStageStatus;
};

type DeckAnalysisLoadingProps = {
  slideCount: number | null;
  stages: DeckAnalysisStage[];
  error: string | null;
  onRetry?: () => void;
  onBack?: () => void;
};

function StageIcon({ status }: { status: DeckStageStatus }) {
  if (status === "completed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"
      >
        <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
          <path
            d="M3.5 8.2L6.5 11.2L12.5 5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  if (status === "processing") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-navy/10 text-navy"
      >
        <svg viewBox="0 0 24 24" fill="none" className="size-4 animate-spin motion-reduce:animate-none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (status === "failed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700"
      >
        <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
          <path d="M5 5l6 6M11 5l-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-warm-border bg-cream"
    >
      <span className="size-1.5 rounded-full bg-muted/50" />
    </span>
  );
}

export function DeckAnalysisLoading({
  slideCount,
  stages,
  error,
  onRetry,
  onBack,
}: DeckAnalysisLoadingProps) {
  return (
    <section aria-labelledby="deck-loading-heading" className="animate-fade-up flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1
          id="deck-loading-heading"
          className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.1rem]"
        >
          Memeriksa deck kamu...
        </h1>
        {slideCount !== null && (
          <p className="text-sm text-muted">
            Terdeteksi {slideCount} slide pada file PDF kamu.
          </p>
        )}
      </div>

      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-lg rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_8px_26px_rgba(32,37,52,0.04)]"
      >
        <ul className="flex flex-col gap-4">
          {stages.map((stage) => {
            const textClass =
              stage.status === "processing"
                ? "font-semibold text-navy"
                : stage.status === "failed"
                  ? "font-semibold text-red-800"
                  : stage.status === "completed"
                    ? "font-medium text-ink"
                    : "text-muted";

            return (
              <li key={stage.id} className="flex items-center gap-3.5">
                <StageIcon status={stage.status} />
                <span className={`text-sm sm:text-[15px] ${textClass}`}>{stage.label}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {error && (
        <div
          role="alert"
          className="flex w-full max-w-lg flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"
        >
          <p>{error}</p>
          <div className="flex flex-wrap gap-2.5">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                Coba lagi
              </button>
            )}
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-warm-border bg-white px-5 py-2 text-xs font-semibold text-ink transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                Kembali ke form
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
