"use client";

// Tombol di bawah laporan setelah latihan.
import { Spinner } from "@/components/loading";
import type { FinishViewProps } from "@/components/types";

const PRIMARY =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-navy px-7 text-sm font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "press inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-navy px-7 text-sm font-semibold text-navy transition hover:bg-navy-tint";

export function FinishView({ naming, name, saving, error, onNameChange, onRepeat, onFinish, onSave }: FinishViewProps) {
  return (
    <section
      aria-label="Setelah latihan"
      className="animate-fade-up flex flex-col gap-4 rounded-2xl border border-warm-border bg-white p-5 sm:p-6"
    >
      {naming ? (
        <form
          className="flex flex-col gap-3.5"
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
        >
          <label htmlFor="nama-latihan" className="font-display text-lg font-extrabold tracking-tight text-ink">
            Nama latihan
          </label>
          <input
            id="nama-latihan"
            className="min-h-11 rounded-xl border-[1.5px] border-warm-border bg-white px-4 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20"
            value={name}
            maxLength={80}
            onChange={(e) => onNameChange(e.target.value)}
            autoFocus
            required
          />
          <button type="submit" aria-busy={saving} className={`max-sm:w-full sm:self-start ${PRIMARY}`} disabled={saving || !name.trim()}>
            {saving && <Spinner size="sm" />}
            <span>{saving ? "Menyimpan..." : "Simpan dan selesai"}</span>
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3 text-sm font-semibold text-ink sm:text-base">
            <span aria-hidden="true" className="animate-pop-in grid size-8 shrink-0 place-items-center rounded-full bg-[#E3EFE3] text-[#2F6B3A]">
              <svg viewBox="0 0 24 24" className="size-4.5">
                <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            Laporan sudah tersimpan di riwayat.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <button type="button" className={PRIMARY} onClick={onRepeat}>
              Ulangi latihan ini
            </button>
            <button type="button" className={SECONDARY} onClick={onFinish}>
              Selesai
            </button>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-2xl bg-[#F7E0DE] px-4 py-2.5 text-sm text-[#7a1a14]">
          {error}
        </p>
      )}
    </section>
  );
}
