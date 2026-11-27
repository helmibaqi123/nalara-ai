export const CARD = "rounded-[24px] bg-white p-5 sm:p-7";
export const RUST = "#833514";

/** 3:58 (tanpa nol di depan menit). */
export function mss(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** 03:58 */
export function mmss(ms: number) {
  return mss(ms).padStart(5, "0");
}

export function DeltaPill({ delta, estimate = false }: { delta: number | null; estimate?: boolean }) {
  if (estimate) {
    return <span className="rounded-full bg-butter px-2.5 py-0.5 text-xs font-bold text-ink">Perkiraan</span>;
  }
  if (delta === null || delta === 0) {
    return (
      <span aria-label="Sama dengan sesi lalu" className="grid size-7 place-items-center rounded-full bg-[#EFEBE2] text-xs font-bold text-muted">
        –
      </span>
    );
  }
  const up = delta > 0;
  return (
    <span
      aria-label={`${up ? "Naik" : "Turun"} ${Math.abs(delta)} dari sesi lalu`}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
        up ? "bg-[#E3EFE3] text-[#2F6B3A]" : "bg-[#F7E0DE] text-[#B3261E]"
      }`}
    >
      <span aria-hidden="true" className="text-[0.6rem]">{up ? "▲" : "▼"}</span>
      {up ? "+" : "−"}
      {Math.abs(delta)}
    </span>
  );
}

export function Chip({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls = "inline-flex items-center gap-1 rounded-full bg-[#E8ECF5] px-3 py-1 text-xs font-semibold text-navy";
  return href ? (
    <a href={href} className={`${cls} hover:bg-[#d9dfee]`}>
      {children}
    </a>
  ) : (
    <span className={cls}>{children}</span>
  );
}

/** Titik terpenuhi (navy) atau silang (rust). */
export function CheckDot({ ok, label }: { ok: boolean; label?: string }) {
  return ok ? (
    <span role="img" aria-label={label ? `${label}: terpenuhi` : "terpenuhi"} className="inline-block size-5 rounded-full bg-navy align-middle" />
  ) : (
    // ponytail: preflight Tailwind bikin svg display:block → harus inline-block agar ikut text-center sel tabel
    <svg role="img" aria-label={label ? `${label}: belum` : "belum"} viewBox="0 0 20 20" className="inline-block size-5 text-rust align-middle">
      <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function TableToggle({ asTable, onToggle }: { asTable: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} className="self-start text-sm font-semibold text-navy underline underline-offset-4">
      {asTable ? "Lihat sebagai grafik" : "Lihat sebagai tabel"}
    </button>
  );
}
