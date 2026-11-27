"use client";

import Link from "next/link";
import { useState } from "react";

import type { DashboardSessionItem } from "@/components/dashboard/types";
import { formatDate } from "@/components/profile/format";

type Filter = "all" | "done" | "open";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "done", label: "Selesai" },
  { id: "open", label: "Belum selesai" },
];

/** Link untuk melanjutkan atau membuka sesi, sama dengan logika dashboard lama. */
export function sessionHref(s: { id: string; status: string }) {
  return s.status === "draft" || s.status === "deck_checked" ? "/latihan" : `/sesi/${s.id}`;
}

export function ProfileSessions({ sessions }: { sessions: DashboardSessionItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = sessions.filter((s) =>
    filter === "all" ? true : filter === "done" ? s.status === "completed" : s.status !== "completed",
  );

  return (
    <section aria-labelledby="riwayat-heading" className="flex flex-col gap-4">
      <h2 id="riwayat-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Riwayat sesi
      </h2>

      <div role="group" aria-label="Saring riwayat" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-10 rounded-full px-5 text-sm font-semibold transition ${
              filter === f.id ? "bg-navy text-white" : "border-[1.5px] border-warm-border text-ink hover:bg-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-[24px] bg-white px-6 py-5 text-sm text-muted">Belum ada sesi di kategori ini.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((s) => {
            const done = s.status === "completed";
            return (
              <li
                key={s.id}
                className="grid items-center gap-x-6 gap-y-3 rounded-[24px] bg-white px-6 py-5 shadow-[0_4px_14px_rgba(30,36,51,0.04)] sm:grid-cols-[1fr_5rem_8.5rem_9.5rem]"
              >
                <div>
                  <p className="font-display text-lg font-extrabold text-ink">{formatDate(s.createdAt)}</p>
                  <p className="text-sm text-muted">
                    {s.themeLabel} · {s.roleLabel} · {s.eventTypeLabel}
                  </p>
                </div>
                <p className="font-display text-4xl font-extrabold text-ink sm:text-center">
                  {done && s.totalScore !== null ? s.totalScore : <span aria-label="Belum ada skor">–</span>}
                </p>
                <span
                  className={`justify-self-start rounded-full px-3.5 py-1 text-center text-xs font-semibold sm:justify-self-stretch ${
                    done ? "bg-[#E3EFE3] text-[#2F6B3A]" : "bg-[#F8ECD6] text-[#8A5A00]"
                  }`}
                >
                  {done ? "✓ Selesai" : "Belum selesai"}
                </span>
                <Link
                  href={sessionHref(s)}
                  className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition ${
                    done
                      ? "border-[1.5px] border-navy text-navy hover:bg-[#E8ECF5]"
                      : "bg-navy text-white hover:bg-navy-dark"
                  }`}
                >
                  {done ? "Lihat laporan" : "Lanjutkan"}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
