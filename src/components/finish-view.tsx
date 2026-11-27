"use client";

// Tombol di bawah laporan setelah latihan. Gaya tombol pill dari desain frontend; teks mengikuti main.
import type { FinishViewProps } from "@/components/types";

const PRIMARY =
  "press inline-flex min-h-[52px] items-center justify-center rounded-full bg-navy px-8 text-base font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "press inline-flex min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-navy px-8 text-base font-semibold text-navy transition hover:bg-navy-tint";

export function FinishView({ naming, name, saving, error, onNameChange, onRepeat, onFinish, onSave }: FinishViewProps) {
  return (
    <section aria-label="Setelah latihan" className="animate-fade-up flex flex-col gap-4 rounded-[28px] bg-white p-6 sm:p-8">
      {naming ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
        >
          <label htmlFor="nama-latihan" className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Nama latihan
          </label>
          <input
            id="nama-latihan"
            className="min-h-[52px] rounded-2xl border-[1.5px] border-warm-border bg-white px-5 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20"
            value={name}
            maxLength={80}
            onChange={(e) => onNameChange(e.target.value)}
            autoFocus
            required
          />
          <button type="submit" className={`max-sm:w-full sm:self-start ${PRIMARY}`} disabled={saving || !name.trim()}>
            {saving ? "Menyimpan..." : "Simpan dan selesai"}
          </button>
        </form>
      ) : (
        <>
          <p className="flex items-center gap-3 text-base font-semibold text-ink">
            <span aria-hidden="true" className="animate-pop-in grid size-9 shrink-0 place-items-center rounded-full bg-[#E3EFE3] text-[#2F6B3A]">
              <svg viewBox="0 0 24 24" className="size-5">
                <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            Laporan sudah tersimpan di riwayat.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <button type="button" className={PRIMARY} onClick={onRepeat}>
              Ulangi latihan ini
            </button>
            <button type="button" className={SECONDARY} onClick={onFinish}>
              Selesai
            </button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
          {error}
        </p>
      )}
    </section>
  );
}
