type AnalysisErrorStateProps = {
  message: string;
  recoveryHint?: string | null;
  busy?: boolean;
  onRetry: () => void;
};

export function AnalysisErrorState({
  message,
  recoveryHint,
  busy = false,
  onRetry,
}: AnalysisErrorStateProps) {
  return (
    <section
      role="alert"
      className="animate-fade-up flex w-full max-w-md flex-col items-center gap-4 rounded-[1.5rem] border border-warm-border bg-white p-7 text-center shadow-[0_12px_36px_rgba(32,37,52,0.06)] sm:p-9"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
          Analisisnya kepotong.
        </h1>
        <p className="text-sm leading-relaxed text-muted">{message}</p>
        {recoveryHint && (
          <p className="text-xs leading-relaxed text-muted">{recoveryHint}</p>
        )}
      </div>

      <button
        type="button"
        onClick={onRetry}
        disabled={busy}
        aria-busy={busy}
        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.2)] transition duration-150 hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-65"
      >
        {busy ? "Mencoba lagi..." : "Coba lagi"}
      </button>
    </section>
  );
}
