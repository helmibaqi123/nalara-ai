"use client";

// Halaman satu latihan. Tidak ada desain frontend untuk halaman ini; gaya mengikuti riwayat dan laporan.
import type { PracticeViewProps } from "@/components/types";
import { formatDate } from "@/lib/practice-name";

const PRIMARY =
  "press inline-flex min-h-[52px] items-center justify-center rounded-full bg-navy px-8 text-base font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "press inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-warm-border bg-white px-5 text-sm font-semibold text-navy transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";
const DANGER =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-[#B3261E] transition hover:bg-[#F7E0DE] disabled:cursor-not-allowed disabled:opacity-50";

export function PracticeView(props: PracticeViewProps) {
  const { practice, selectedSessionId, editing, saving } = props;

  return (
    <section className="flex flex-col gap-8 break-words">
      <header className="flex flex-col gap-4">
        {editing ? (
          <form
            className="animate-pop-in flex flex-col gap-3 rounded-[28px] bg-white p-5 sm:p-6"
            onSubmit={(event) => {
              event.preventDefault();
              props.onSaveName();
            }}
          >
            <label htmlFor="ubah-nama" className="text-sm font-semibold text-ink">
              Nama latihan
            </label>
            <input
              id="ubah-nama"
              className="min-h-[52px] rounded-2xl border-[1.5px] border-warm-border bg-white px-5 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20"
              value={props.nameDraft}
              maxLength={80}
              onChange={(e) => props.onNameDraftChange(e.target.value)}
              autoFocus
              required
            />
            <div className="flex flex-wrap gap-3">
              <button type="submit" className={`${PRIMARY} min-h-11 px-6 text-sm`} disabled={saving || !props.nameDraft.trim()}>
                Simpan nama
              </button>
              <button type="button" className={SECONDARY} onClick={props.onCancelEdit}>
                Batal
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{props.name}</h1>
            <button type="button" className={SECONDARY} onClick={props.onEditName}>
              Ubah nama
            </button>
          </div>
        )}
        <p className="text-base text-muted">{props.settings}</p>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button type="button" className={PRIMARY} onClick={props.onRepeat}>
            Ulangi latihan ini
          </button>
          <button type="button" className={DANGER} onClick={props.onDelete} disabled={saving}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Hapus latihan
          </button>
        </div>
        {props.error && (
          <p role="alert" className="rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
            {props.error}
          </p>
        )}
      </header>

      {practice.attempts.length > 1 && (
        <div role="group" aria-label="Pilih percobaan" className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
          {practice.attempts.map((attempt) => {
            const selected = attempt.session_id === selectedSessionId;
            const score = attempt.status === "completed" ? Math.round(attempt.total_score ?? 0) : "belum selesai";
            return (
              <button
                key={attempt.session_id}
                type="button"
                aria-pressed={selected}
                onClick={() => props.onSelectAttempt(attempt.session_id)}
                className={`press flex shrink-0 flex-col items-start rounded-[20px] border-[1.5px] px-5 py-3 text-left transition ${
                  selected ? "border-navy bg-navy text-white" : "border-warm-border bg-white text-ink hover:border-navy/40"
                }`}
              >
                <span className="font-semibold">
                  Percobaan {attempt.number}: {score}
                </span>
                <span className={`text-sm ${selected ? "text-white/85" : "text-muted"}`}>{formatDate(attempt.created_at)}</span>
              </button>
            );
          })}
        </div>
      )}

      <div>{props.children}</div>
    </section>
  );
}
