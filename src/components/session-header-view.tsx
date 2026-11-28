// Bagian atas halaman sesi: nama latihan, pengaturan, dan tanggal.
import type { SessionHeaderViewProps } from "@/components/types";

export function SessionHeaderView({ name, settings, date }: SessionHeaderViewProps) {
  return (
    <header className="flex flex-col gap-1 border-b border-warm-border pb-4 break-words">
      <p className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{name}</p>
      <p className="text-sm text-muted">
        {settings} · {date}
      </p>
    </header>
  );
}
