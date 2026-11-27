"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

type AppNavbarProps = {
  activePath?: string;
};

const NAV_ITEMS = [
  { href: "/latihan", label: "Latihan baru" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/akun", label: "Akun" },
] as const;

export function AppNavbar({ activePath }: AppNavbarProps = {}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const currentPath = activePath ?? pathname;

  return (
    <header className="border-b border-warm-border bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md font-display text-lg font-extrabold tracking-tight text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
          aria-label="Nalara, beranda"
        >
          <span>Nalara</span>
          <span aria-hidden="true" className="inline-block size-2 translate-y-0.5 rounded-full bg-butter" />
        </Link>

        {/* Navigasi desktop */}
        <nav aria-label="Navigasi aplikasi" className="hidden items-center gap-1 sm:flex">
          {NAV_ITEMS.map((item) => {
            const active = currentPath === item.href || currentPath.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                  active
                    ? "font-semibold text-navy"
                    : "font-medium text-muted hover:bg-cream hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <form action="/auth/keluar" method="post">
            <button
              type="submit"
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-medium text-muted transition duration-150 hover:bg-cream hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Keluar
            </button>
          </form>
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
          aria-label="Navigasi aplikasi seluler"
          onKeyDown={(event) => {
            if (event.key === "Escape") setMenuOpen(false);
          }}
          className="flex flex-col gap-1 border-t border-warm-border bg-white px-5 py-3 sm:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPath === item.href || currentPath.startsWith(`${item.href}/`);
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
          <form action="/auth/keluar" method="post">
            <button
              type="submit"
              className="inline-flex min-h-11 w-full cursor-pointer items-center rounded-xl px-3 py-2 text-left text-sm font-medium text-muted hover:bg-cream hover:text-ink"
            >
              Keluar
            </button>
          </form>
        </nav>
      )}
    </header>
  );
}
