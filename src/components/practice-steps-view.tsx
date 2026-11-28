// Penanda langkah latihan: Form → Cek deck → Mikrofon → Presentasi → Analisis. Langkah yang aman bisa dibuka lagi.
const STEPS = ["Form", "Cek deck", "Mikrofon", "Presentasi", "Analisis"] as const;

export type PracticeStepsViewProps = {
  /** 0 = Form … 4 = Analisis. */
  current: number;
  /** Batas indeks langkah tertinggi yang sudah dicapai dan aman dikunjungi ulang. */
  reachable?: number;
  /** Langkah di bawah indeks ini tidak bisa dibuka lagi (mis. deck terkunci setelah presentasi dikirim). */
  minReachable?: number;
  /** Callback saat pengguna memilih langkah yang dapat diklik. */
  onSelect?: (index: number) => void;
  /** Nonaktifkan perpindahan langkah saat proses jaringan/analisis berjalan. */
  disabled?: boolean;
};

export function PracticeStepsView({ current, reachable, minReachable = 0, onSelect, disabled = false }: PracticeStepsViewProps) {
  const maxReachable = reachable ?? current;

  return (
    <nav aria-label="Langkah latihan">
      <ol className="flex items-center gap-1.5 sm:gap-2">
        {STEPS.map((label, index) => {
          const done = index < current;
          const active = index === current;
          const interactive =
            Boolean(onSelect) && !disabled && index >= minReachable && index <= maxReachable && index !== current;
          const actionHint = index < current ? `Kembali ke ${label}` : `Buka kembali ${label}`;

          const content = (
            <>
              <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-warm-border transition-colors group-hover:bg-navy/25">
                {(done || active) && (
                  <span
                    className={`animate-grow-x absolute inset-0 rounded-full ${done ? "bg-navy" : "bg-rust"}`}
                    style={{ animationDelay: `${index * 60}ms` }}
                  />
                )}
              </span>
              <span
                className={`truncate text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "text-ink"
                    : done
                      ? "text-navy group-hover:text-navy-dark"
                      : interactive
                        ? "text-navy/85 group-hover:text-navy"
                        : "text-muted"
                } ${active ? "" : "max-sm:sr-only"}`}
              >
                <span className="sr-only">{done ? "Selesai: " : active ? "Sekarang: " : "Berikutnya: "}</span>
                {label}
              </span>
            </>
          );

          return (
            <li key={label} className="min-w-0 flex-1" aria-current={active ? "step" : undefined}>
              {interactive ? (
                <button
                  type="button"
                  onClick={() => onSelect?.(index)}
                  aria-label={actionHint}
                  title={actionHint}
                  className="group flex w-full cursor-pointer flex-col gap-1.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
                >
                  {content}
                </button>
              ) : (
                <div className="flex flex-col gap-1.5">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
