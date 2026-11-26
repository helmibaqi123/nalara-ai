import Link from "next/link";
import type { ReactNode } from "react";

import { AuthWaveBackdrop } from "@/components/auth-wave-backdrop";

const EXAMINERS = ["Dosen", "Juri", "Profesional", "Teman sebaya"] as const;

type AuthSplitLayoutProps = {
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
};

export function AuthSplitLayout({
  children,
  backHref = "/",
  backLabel = "Kembali ke beranda",
}: AuthSplitLayoutProps) {
  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-hidden bg-cream lg:flex-row">
      {/* Panel kiri — Identitas & pengalaman merek (~43% desktop) */}
      <aside
        aria-label="Informasi AI Penguji"
        className="relative flex shrink-0 flex-col justify-center overflow-hidden bg-navy px-6 pt-8 pb-16 text-white sm:px-10 sm:pt-10 sm:pb-16 lg:min-h-dvh lg:w-[43%] lg:px-12 lg:py-12 xl:px-16"
      >
        <AuthWaveBackdrop />

        <div className="relative z-10 mx-auto flex w-full max-w-md flex-col gap-4 lg:mx-0 lg:gap-5">
          {/* Wordmark produk dengan aksen butter yellow */}
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-1.5 rounded-md font-display text-lg font-extrabold tracking-tight text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-butter sm:text-xl"
          >
            <span>AI Penguji</span>
            <span aria-hidden="true" className="inline-block size-2 translate-y-0.5 rounded-full bg-butter" />
          </Link>

          <h2 className="font-display text-2xl leading-[1.14] font-extrabold tracking-tight text-white sm:text-3xl lg:text-[2.15rem] xl:text-[2.4rem]">
            Satu langkah lagi{" "}
            <span className="block sm:inline lg:block">
              sebelum <span className="font-serif font-medium italic text-butter">disidang.</span>
            </span>
          </h2>

          {/* Empat label penguji */}
          <ul
            aria-label="Pilihan penguji AI"
            className="flex flex-wrap items-center gap-2 pt-0.5 lg:gap-2.5 lg:pt-1"
          >
            {EXAMINERS.map((role) => (
              <li
                key={role}
                className="rounded-full bg-butter px-3.5 py-1 text-xs font-bold tracking-tight text-ink shadow-xs sm:text-[13px]"
              >
                {role}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Panel kanan — Konten autentikasi & persetujuan */}
      <main className="flex flex-1 flex-col justify-between bg-cream px-5 py-5 text-ink sm:px-10 sm:py-8 lg:px-14 lg:py-10">
        <div className="flex items-center justify-between">
          <Link
            href={backHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-muted transition hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="size-4 shrink-0"
            >
              <path
                d="M12.5 15L7.5 10L12.5 5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{backLabel}</span>
          </Link>
        </div>

        <div className="animate-fade-up mx-auto my-auto flex w-full max-w-[460px] flex-col py-6 sm:py-8">
          {children}
        </div>

        <div aria-hidden="true" className="hidden h-6 lg:block" />
      </main>
    </div>
  );
}
