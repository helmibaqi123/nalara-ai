// Sapaan dan sisa kuota di halaman latihan.
import type { PracticeHeaderViewProps } from "@/components/types";

export function PracticeHeaderView({ name, remaining, dailyLimit }: PracticeHeaderViewProps) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="font-display text-4xl font-extrabold tracking-tight break-words text-ink sm:text-5xl">Halo, {name}</h1>
      <p className="text-lg text-muted">
        Sisa sesi latihan 24 jam ini:{" "}
        <span className="font-semibold text-ink">
          {remaining} dari {dailyLimit}
        </span>
        .
      </p>
      {remaining === 0 && (
        <p role="status" className="mt-2 rounded-[20px] bg-butter px-5 py-3 text-base font-semibold text-ink">
          Kuota habis. Coba lagi setelah 24 jam dari sesi pertama hari ini.
        </p>
      )}
    </header>
  );
}
