type AnalysisReadyStateProps = {
  roleLabel?: string | null;
  questionCount?: number | null;
  onStartQa: () => void;
};

export function AnalysisReadyState({
  roleLabel,
  questionCount,
  onStartQa,
}: AnalysisReadyStateProps) {
  return (
    <div className="flex w-full flex-col gap-4">
      {(roleLabel || questionCount) && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-ink">
          {roleLabel && (
            <span className="rounded-full bg-butter px-3.5 py-1 font-semibold text-ink">
              Penguji: {roleLabel}
            </span>
          )}
          {typeof questionCount === "number" && (
            <span className="rounded-full border border-warm-border bg-cream px-3.5 py-1 text-muted">
              {questionCount} pertanyaan utama
            </span>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onStartQa}
        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(59,81,131,0.2)] transition duration-150 hover:bg-navy-dark active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        Mulai tanya jawab
      </button>
    </div>
  );
}
