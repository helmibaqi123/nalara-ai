// Bagian atas halaman sesi: nama latihan, pengaturan, dan tanggal.
import type { SessionHeaderViewProps } from "@/components/types";

export function SessionHeaderView({ name, settings, date }: SessionHeaderViewProps) {
  return (
    <div className="flex flex-col gap-1 break-words">
      <p className="font-display text-2xl font-extrabold tracking-tight text-navy">{name}</p>
      <p className="text-sm text-muted">
        {settings} · {date}
      </p>
    </div>
  );
}
