// Penanda langkah latihan (kontrak §0a: penanda statis Form → Cek deck → Mikrofon → Presentasi → Analisis).
const STEPS = ["Form", "Cek deck", "Mikrofon", "Presentasi", "Analisis"] as const;

export type PracticeStepsViewProps = {
  /** 0 = Form … 4 = Analisis. */
  current: number;
};

export function PracticeStepsView({ current }: PracticeStepsViewProps) {
  return (
    <nav aria-label="Langkah latihan">
      <ol className="flex items-center gap-1.5 sm:gap-2">
        {STEPS.map((label, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={label} className="flex min-w-0 flex-1 flex-col gap-1.5" aria-current={active ? "step" : undefined}>
              <span className="relative block h-1.5 overflow-hidden rounded-full bg-warm-border">
                {(done || active) && (
                  <span
                    className={`animate-grow-x absolute inset-0 rounded-full ${done ? "bg-navy" : "bg-rust"}`}
                    style={{ animationDelay: `${index * 60}ms` }}
                  />
                )}
              </span>
              <span
                className={`truncate text-xs font-semibold sm:text-sm ${active ? "text-ink" : done ? "text-navy" : "text-muted"} ${
                  active ? "" : "max-sm:sr-only"
                }`}
              >
                <span className="sr-only">{done ? "Selesai: " : active ? "Sekarang: " : "Berikutnya: "}</span>
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
