export type AnalysisStepStatus = "pending" | "processing" | "completed" | "failed";

export type AnalysisStepItem = {
  id: string;
  label: string;
  status: AnalysisStepStatus;
};

function StepIcon({ status }: { status: AnalysisStepStatus }) {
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
      <span className="size-1.5 rounded-full bg-muted/45" />
    </span>
  );
}

export function AnalysisStepIndicator({ steps }: { steps: AnalysisStepItem[] }) {
  return (
    <ul className="flex flex-col gap-3.5 text-left">
      {steps.map((step) => {
        const textClass =
          step.status === "processing"
            ? "font-semibold text-navy"
            : step.status === "failed"
              ? "font-semibold text-red-800"
              : step.status === "completed"
                ? "font-medium text-ink"
                : "text-muted";

        return (
          <li key={step.id} className="flex items-center gap-3">
            <StepIcon status={step.status} />
            <span className={`text-sm ${textClass}`}>{step.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
