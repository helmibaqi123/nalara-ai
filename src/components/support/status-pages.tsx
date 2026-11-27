"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/support/brand-logo";

const GUTTER = "mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))]";
const PRIMARY =
  "inline-flex min-h-[52px] items-center justify-center rounded-full bg-navy px-8 text-base font-semibold text-white transition hover:bg-navy-dark";

function Shell({ header, children }: { header?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <header className={`${GUTTER} flex items-center justify-between gap-4 py-5`}>
        <BrandLogo />
        {header}
      </header>
      <main className={`${GUTTER} flex flex-1 flex-col items-center justify-center pb-24 text-center`}>{children}</main>
    </div>
  );
}

export function NotFoundView() {
  return (
    <Shell
      header={
        <nav className="flex items-center gap-4">
          <Link href="/masuk" className="hidden min-h-11 items-center px-2 text-base font-semibold text-navy sm:inline-flex">
            Masuk
          </Link>
          <Link href="/latihan" className="inline-flex min-h-11 items-center rounded-full bg-navy px-6 text-base font-semibold text-white hover:bg-navy-dark">
            Mulai latihan
          </Link>
        </nav>
      }
    >
      <div className="relative grid place-items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none font-display text-[11rem] leading-none font-extrabold tracking-tight text-butter select-none sm:text-[22rem] lg:text-[28rem]"
        >
          404
        </span>
        <div className="absolute flex flex-col items-center gap-7 px-2">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl lg:whitespace-nowrap">
            Halaman tidak ditemukan
          </h1>
          <p className="max-w-md text-muted">Alamatnya salah, datanya sudah dihapus, atau halaman itu bukan milikmu.</p>
          <Link href="/latihan" className={PRIMARY}>
            Ke halaman latihan
          </Link>
        </div>
      </div>
    </Shell>
  );
}

export function ServerErrorView({ onRetry }: { onRetry?: () => void }) {
  return (
    <Shell>
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">Terjadi kesalahan</h1>
      <p className="mt-5 text-lg text-muted">Maaf, halaman ini gagal dimuat. Coba lagi sebentar lagi.</p>
      <button type="button" onClick={onRetry ?? (() => window.location.reload())} className={`${PRIMARY} mt-7`}>
        Coba lagi
      </button>
      <Link href="/" className="mt-4 min-h-11 px-4 py-3 text-navy underline">Ke beranda</Link>
    </Shell>
  );
}

/** Ditampilkan di HP untuk alur latihan (presentasi butuh laptop). */
export function MobileGateView() {
  return (
    <div className="flex min-h-dvh flex-col bg-cream px-6 py-5 text-ink">
      <BrandLogo />
      <main className="flex flex-1 flex-col justify-center gap-5 pb-16">
        <h1 className="font-display text-4xl leading-[1.1] font-extrabold tracking-tight">Presentasi lebih enak di laptop.</h1>
        <p className="text-lg leading-relaxed text-muted">
          Buka nalara di laptop pakai Chrome atau Edge. Di HP kamu tetap bisa baca laporan.
        </p>
        <Link href="/profil" className={`${PRIMARY} mt-2 w-full`}>
          Lihat profil
        </Link>
      </main>
    </div>
  );
}

export function DemoStrip({ sampleDeckHref = "/latihan?deck=contoh" }: { sampleDeckHref?: string }) {
  return (
    <div className="bg-butter px-4 py-2 text-center text-sm font-medium text-ink">
      Mode demo untuk juri · 30 sesi per hari · pakai deck contoh.{" "}
      <Link href={sampleDeckHref} className="ml-2 font-semibold text-navy underline underline-offset-4">
        Pakai deck contoh
      </Link>
    </div>
  );
}
