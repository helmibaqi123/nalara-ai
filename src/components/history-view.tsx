"use client";

// Riwayat per latihan. Gaya kartu dan isian dari desain frontend; isi dan aturan mengikuti main (PRD §4a).
import Link from "next/link";

import { HistoryListSkeleton } from "@/components/loading";
import { PageTitleView } from "@/components/page-title-view";
import type { HistoryViewProps, Option, Practice } from "@/components/types";
import { formatDate, practiceName } from "@/lib/practice-name";

const FIELD =
  "min-h-12 w-full rounded-2xl border-[1.5px] border-warm-border bg-white px-5 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20";

// Skor besar + lencana status seperti kartu riwayat desain frontend; teks status dari main.
function LatestState({ practice }: { practice: Practice }) {
  const latest = practice.attempts[0];
  if (latest.status === "completed") {
    return (
      <span className="flex items-center gap-3">
        <span className="font-display text-2xl font-extrabold tabular-nums text-ink">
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
      <PageTitleView title="Riwayat latihan" description="Latihan terakhir di atas. Buka untuk melihat laporan atau mengulang." />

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

      {loading && <HistoryListSkeleton />}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-[20px] bg-[#F7E0DE] px-5 py-4 text-base text-[#7a1a14] sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{error}</p>
          {props.onRetry && (
            <button
              type="button"
              onClick={props.onRetry}
              className="press inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#7a1a14] shadow-2xs transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a1a14]"
            >
              Coba lagi
            </button>
          )}
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="animate-fade-up flex flex-col items-center gap-4 rounded-[24px] bg-white px-6 py-12 text-center">
          <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-navy-tint text-navy">
            <svg viewBox="0 0 24 24" fill="none" className="size-7">
              {noMatch ? (
                <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-7 9a7 7 0 0 0 14 0M12 19v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </span>
          <p className="text-base font-semibold text-ink">
            {noMatch ? "Tidak ada latihan yang cocok." : "Belum ada latihan yang sampai ke tanya jawab."}
          </p>
          {!noMatch && (
            <Link
              href="/latihan"
              className="press inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-7 text-base font-semibold text-white hover:bg-navy-dark"
            >
              Mulai latihan
            </Link>
          )}
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {items.map((practice, index) => {
          const name = practiceName(practice, label(eventTypes, practice.event_type_id), label(themes, practice.theme_id));
          return (
            <li
              key={practice.id}
              style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
              className="animate-fade-up lift flex flex-col gap-4 rounded-2xl border border-warm-border bg-white px-5 py-4 break-words shadow-[0_2px_10px_rgba(32,37,52,0.02)] hover:border-navy/30 sm:flex-row sm:items-center sm:justify-between sm:px-6"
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
                  className="press inline-flex min-h-11 items-center justify-center rounded-full border border-navy px-6 text-sm font-semibold text-navy hover:bg-navy-tint max-sm:flex-1"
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
