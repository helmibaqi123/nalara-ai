import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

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
      {/* Panel kiri: identitas merek */}
      <aside
        aria-label="Tentang nalara"
        className="flex shrink-0 flex-col justify-between gap-8 bg-navy px-6 py-6 text-white sm:px-10 sm:py-8 lg:min-h-dvh lg:w-[43%] lg:px-14 lg:py-10 xl:px-16"
      >
        <div className="flex items-center">
          <Link
            href="/"
            aria-label="Nalara, beranda"
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md font-display text-[1.8rem] leading-none font-extrabold tracking-[-0.065em] text-cream transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-butter"
          >
            <Image src="/logo.png" alt="" width={40} height={40} className="size-10 rounded-[0.55rem]" />
            <span className="inline-flex items-baseline">
              nalara
              <span aria-hidden="true" className="text-[1.4em] leading-[0.65] text-butter">
                .
              </span>
            </span>
          </Link>
        </div>

        <div className="mx-auto my-auto flex w-full max-w-lg flex-col gap-5 lg:mx-0">
          <p className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Satu langkah lagi sebelum mulai{" "}
            <em className="font-serif font-semibold italic text-butter">berlatih.</em>
          </p>
          <p className="max-w-md text-base leading-relaxed text-[#d0d7e3] sm:text-lg">
            Latih presentasimu dengan suara dan hadapi tanya jawab penguji AI.
          </p>
        </div>

        <div aria-hidden="true" className="hidden h-11 lg:block" />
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

        <div className="animate-fade-up mx-auto my-auto flex w-full max-w-[520px] flex-col py-6 sm:py-8">
          {children}
        </div>

        <div aria-hidden="true" className="hidden h-6 lg:block" />
      </main>
    </div>
  );
}

/** "Langkah 1 dari 2" + garis per langkah (masuk, persetujuan). */
export function StepIndicator({ step, total = 2 }: { step: number; total?: number }) {
  return (
    <p className="flex items-center gap-3 text-sm font-semibold text-muted">
      Langkah {step} dari {total}
      <span aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 w-7 rounded-full ${i < step ? "bg-navy" : "bg-warm-border"}`} />
        ))}
      </span>
    </p>
  );
}
