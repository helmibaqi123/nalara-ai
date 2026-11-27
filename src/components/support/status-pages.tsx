"use client";

// Halaman 404 dan error. Desain dari tim frontend; teks dan tombol mengikuti main.
import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/support/brand-logo";

const GUTTER = "mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))]";
const PRIMARY =
  "inline-flex min-h-[52px] items-center justify-center rounded-full bg-navy px-8 text-base font-semibold text-white transition hover:bg-navy-dark";
const SECONDARY =
  "inline-flex min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-navy px-8 text-base font-semibold text-navy transition hover:bg-navy-tint";

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <header className={`${GUTTER} flex items-center justify-between gap-4 py-5`}>
        <BrandLogo />
      </header>
      <main className={`${GUTTER} flex flex-1 flex-col items-center justify-center pb-24 text-center`}>{children}</main>
    </div>
  );
}

export function NotFoundView() {
  return (
    <Shell>
      <div className="relative grid place-items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none font-display text-[11rem] leading-none font-extrabold tracking-tight text-butter select-none sm:text-[22rem] lg:text-[28rem]"
        >
          404
        </span>
        <div className="absolute flex flex-col items-center gap-5 px-2">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">Halaman tidak ditemukan</h1>
          <p className="max-w-md text-lg text-muted">Alamatnya salah, datanya sudah dihapus, atau halaman itu bukan milikmu.</p>
          <Link href="/latihan" className={PRIMARY}>
            Ke halaman latihan
          </Link>
        </div>
      </div>
    </Shell>
  );
}

export function ServerErrorView({ onRetry }: { onRetry: () => void }) {
  return (
    <Shell>
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">Terjadi kesalahan</h1>
      <p className="mt-5 text-lg text-muted">Maaf, halaman ini gagal dimuat. Coba lagi sebentar lagi.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-4">
        <button type="button" onClick={onRetry} className={PRIMARY}>
          Coba lagi
        </button>
        <Link href="/" className={SECONDARY}>
          Ke beranda
        </Link>
      </div>
    </Shell>
  );
}
