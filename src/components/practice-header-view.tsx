// Sapaan dan sisa kuota di halaman latihan. Ringkas satu baris agar judul tiap langkah tetap paling menonjol.
import type { PracticeHeaderViewProps } from "@/components/types";

export function PracticeHeaderView({ name, remaining, dailyLimit }: PracticeHeaderViewProps) {
  if (remaining === 0) {
    return (
      <header className="flex flex-col gap-4">
        <p className="text-base font-semibold break-words text-ink">Halo, {name}</p>
        <div role="status" className="flex flex-col gap-2 rounded-[24px] bg-butter p-5 sm:p-7">
          <h1 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            Sisa sesi latihan 24 jam ini: {remaining} dari {dailyLimit}.
          </h1>
          <p className="text-base font-semibold text-ink">Kuota habis. Coba lagi setelah 24 jam dari sesi pertama hari ini.</p>
        </div>
      </header>
    );
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <p className="min-w-0 text-base font-semibold break-words text-ink">Halo, {name}</p>
      <p className="rounded-full bg-butter px-4 py-2 text-sm font-semibold text-ink">
        Sisa sesi latihan 24 jam ini: {remaining} dari {dailyLimit}.
      </p>
    </header>
  );
}
