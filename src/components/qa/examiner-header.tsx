type ExaminerHeaderProps = {
  roleLabel: string;
  currentNumber: number;
  targetCount: number;
  answeredCount: number;
};

export function ExaminerHeader({
  roleLabel,
  currentNumber,
  targetCount,
  answeredCount,
}: ExaminerHeaderProps) {
  const safeTarget = Math.max(1, targetCount);
  const displayNumber = Math.min(Math.max(1, currentNumber), safeTarget);

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <span className="inline-flex min-h-9 items-center rounded-full border border-warm-border bg-white px-4 py-1 text-xs font-semibold text-ink shadow-2xs">
        Penguji: {roleLabel}
      </span>

      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-muted">
          Pertanyaan {displayNumber} dari {safeTarget}
        </span>

        <div
          aria-hidden="true"
          className="flex items-center gap-1.5"
        >
          {Array.from({ length: safeTarget }, (_, index) => {
            const isCompleted = index < answeredCount;
            const isCurrent = index === displayNumber - 1;
            return (
              <span
                key={index}
                className={`h-1.5 w-6 rounded-full transition-colors duration-200 ${
                  isCompleted || isCurrent ? "bg-navy" : "bg-warm-border"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
