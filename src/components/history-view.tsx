"use client";

// Riwayat per latihan. Gaya kartu dan isian dari desain frontend; isi dan aturan mengikuti main (PRD §4a).
import type { HistoryViewProps, Option, Practice } from "@/components/types";
import { formatDate, practiceName } from "@/lib/practice-name";

const FIELD =
  "min-h-[52px] w-full rounded-2xl border-[1.5px] border-warm-border bg-white px-5 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20";

// Skor besar + lencana status seperti kartu riwayat desain frontend; teks status dari main.
function LatestState({ practice }: { practice: Practice }) {
  const latest = practice.attempts[0];
  if (latest.status === "completed") {
    return (
      <span className="flex items-center gap-3">
        <span className="font-display text-3xl font-extrabold tabular-nums text-ink">
          <span className="sr-only">Skor terakhir </span>
          {Math.round(latest.total_score ?? 0)}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3EFE3] px-3 py-1 text-xs font-semibold text-[#2F6B3A]">
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
            <path d="M3.5 8.2L6.5 11.2L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Selesai
        </span>
      </span>
    );
  }
  return (
    <span className="flex items-center gap-3">
      <span aria-hidden="true" className="text-xl font-bold text-muted">
        —
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf0c2] px-3 py-1 text-xs font-semibold text-ink">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 5v3.2l2 1.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {latest.status === "scoring" ? "Menunggu laporan" : `Tanya jawab ${latest.answered_count} dari ${latest.target_count}`}
      </span>
    </span>
  );
}

export function HistoryView(props: HistoryViewProps) {
  const { items, eventTypes, roles, themes, loading, error, noMatch, query, eventFilter } = props;
  const label = (options: Option[], id: string) => options.find((item) => item.id === id)?.label ?? id;

  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Riwayat latihan</h1>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_16rem]">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">Cari nama latihan</span>
          <input className={FIELD} type="search" value={query} onChange={(e) => props.onQueryChange(e.target.value)} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">Jenis acara</span>
          <span className="relative block">
            <select className={`${FIELD} appearance-none pr-12`} value={eventFilter} onChange={(e) => props.onEventFilterChange(e.target.value)}>
              <option value="">Semua jenis acara</option>
              {eventTypes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-navy">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </label>
      </div>

      {loading && (
        <div className="flex flex-col gap-3" aria-hidden="true">
          <div className="h-28 animate-pulse rounded-[24px] bg-white/70 motion-reduce:animate-none" />
          <div className="h-28 animate-pulse rounded-[24px] bg-white/70 motion-reduce:animate-none" />
        </div>
      )}
      {loading && (
        <p role="status" className="text-base text-muted">
          Memuat riwayat.
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
          {error}
        </p>
      )}
      {!loading && !error && items.length === 0 && (
        <p className="rounded-[24px] border border-warm-border bg-white px-6 py-12 text-center text-lg text-ink">
          {noMatch ? "Tidak ada latihan yang cocok." : "Belum ada latihan yang sampai ke tanya jawab."}
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {items.map((practice) => {
          const name = practiceName(practice, label(eventTypes, practice.event_type_id), label(themes, practice.theme_id));
          return (
            <li
              key={practice.id}
              className="animate-fade-up flex flex-col gap-4 rounded-2xl border border-warm-border bg-white px-5 py-4 break-words shadow-[0_2px_10px_rgba(32,37,52,0.02)] transition duration-150 hover:border-navy/30 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-base font-bold text-ink">{name}</p>
                <p className="text-sm text-muted">
                  {label(eventTypes, practice.event_type_id)} · {label(roles, practice.role_id)} · {label(themes, practice.theme_id)} ·{" "}
                  {practice.target_duration_sec / 60} menit
                </p>
                <p className="text-sm text-muted">
                  {formatDate(practice.last_attempt_at)} · {practice.attempts.length} percobaan
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                <LatestState practice={practice} />
                <button
                  type="button"
                  onClick={() => props.onOpen(practice.id)}
                  aria-label={`Buka latihan ${name}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-navy px-6 text-sm font-semibold text-navy transition hover:bg-navy-tint"
                >
                  Buka
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
