"use client";

// Halaman akun. Gaya kartu informasi dan zona hapus dari desain frontend; isi mengikuti main.
import Link from "next/link";

import { PageTitleView } from "@/components/page-title-view";
import type { AccountViewProps } from "@/components/types";

function initials(name: string, email: string): string {
  const source = name.trim() || email.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  return (parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : source.slice(0, 2)).toUpperCase();
}

export function AccountView(props: AccountViewProps) {
  const ready = props.confirmText === "HAPUS";

  return (
    <section className="flex flex-col gap-6 break-words">
      <PageTitleView title="Akun" description="Profil, kuota latihan, dan pengaturan akun." />
      {/* Susunan mengikuti halaman profil desain frontend: kartu info di kiri, aksi dan kuota di kanan. */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <section aria-label="Informasi akun" className="flex flex-col gap-5 rounded-[24px] bg-white p-5 sm:p-7">
            <div className="flex items-center gap-4">
              <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-navy font-display text-base font-extrabold text-butter">
                {initials(props.name, props.email)}
              </div>
              <dl className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                <div className="min-w-0">
                  <dt className="text-xs font-semibold text-muted">Nama</dt>
                  <dd className="text-base font-medium text-ink">{props.name}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-semibold text-muted">Email</dt>
                  <dd className="text-base font-medium [overflow-wrap:anywhere] text-ink">{props.email}</dd>
                </div>
              </dl>
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-warm-border pt-4">
              <form action="/auth/keluar" method="post">
                <button
                  type="submit"
                  className="press inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-navy px-6 text-sm font-semibold text-navy hover:bg-navy-tint"
                >
                  Keluar
                </button>
              </form>
              <Link href="/kebijakan-privasi" className="min-h-11 py-2.5 text-sm font-semibold text-navy underline underline-offset-4">
                Kebijakan privasi
              </Link>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <Link
            href="/latihan"
            className="press animate-fade-up inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-7 text-[0.9375rem] font-semibold text-white hover:bg-navy-dark"
          >
            Mulai latihan
          </Link>
          <section aria-label="Kuota" className="flex items-center justify-between gap-4 rounded-[24px] bg-butter p-5 sm:p-7">
            <p className="text-base font-semibold text-ink">Sisa sesi latihan 24 jam ini:</p>
            <p className="font-display text-3xl font-extrabold tracking-tight whitespace-nowrap text-ink">
              {props.remaining} dari {props.dailyLimit}
            </p>
          </section>
        </div>
      </div>

      <form
        className="flex flex-col gap-4 rounded-[24px] border-[1.5px] border-red-300 bg-white p-5 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault();
          props.onDelete();
        }}
      >
        <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">Hapus akun</h2>
        <p className="text-base text-ink">Semua latihan, transkrip, dan laporan akan dihapus permanen. Tidak bisa dibatalkan.</p>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">Ketik HAPUS untuk melanjutkan</span>
          <input
            className={`min-h-12 w-full max-w-sm rounded-2xl border-[1.5px] bg-white px-4 text-base text-ink transition-colors focus:outline-3 ${
              ready ? "border-[#2F6B3A] focus:outline-[#2F6B3A]/20" : "border-warm-border focus:border-[#B3261E] focus:outline-[#B3261E]/20"
            }`}
            value={props.confirmText}
            onChange={(e) => props.onConfirmTextChange(e.target.value)}
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          className="press inline-flex min-h-12 items-center justify-center rounded-full bg-red-700 px-7 text-base font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-full sm:self-start"
          disabled={!ready || props.deleting}
        >
          {props.deleting ? "Menghapus..." : "Hapus akun saya"}
        </button>
        {props.error && (
          <p role="alert" className="rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
            {props.error}
          </p>
        )}
      </form>
    </section>
  );
}
