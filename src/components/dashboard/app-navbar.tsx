"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// Navigasi aplikasi setelah login (sama dengan main): beranda, Latihan baru, Riwayat, Akun.
const NAV_ITEMS = [
  { href: "/latihan", label: "Latihan baru" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/akun", label: "Akun" },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-warm-border bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] items-center justify-between gap-4 py-3.5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md font-display text-lg font-extrabold tracking-tight text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
          aria-label="Nalara, beranda"
        >
          <span>nalara</span>
          <span aria-hidden="true" className="inline-block size-2 translate-y-0.5 rounded-full bg-butter" />
        </Link>

        {/* Navigasi desktop */}
        <nav aria-label="Navigasi" className="hidden items-center gap-1 sm:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`press relative inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                  active ? "font-semibold text-navy" : "font-medium text-muted hover:bg-cream hover:text-ink"
                }`}
              >
                {item.label}
                {active && <span aria-hidden="true" className="animate-grow-x absolute inset-x-4 -bottom-0.5 h-1 rounded-full bg-butter" />}
              </Link>
            );
          })}
        </nav>

        {/* Tombol menu seluler */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="app-mobile-nav"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex size-11 items-center justify-center rounded-xl border border-warm-border text-ink transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:hidden"
        >
          {menuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {/* Menu seluler */}
      {menuOpen && (
        <nav
          id="app-mobile-nav"
          aria-label="Navigasi seluler"
          onKeyDown={(event) => {
            if (event.key === "Escape") setMenuOpen(false);
          }}
          className="animate-pop-in flex flex-col gap-1 border-t border-warm-border bg-white px-5 py-3 shadow-[0_12px_24px_rgba(30,36,51,0.08)] sm:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-sm ${
                  active ? "bg-cream font-semibold text-navy" : "font-medium text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
