import Link from "next/link";
import type { ReactNode } from "react";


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
      {/* Panel kiri: identitas merek */}
      <aside
        aria-label="Tentang nalara"
        className="flex shrink-0 flex-col justify-center bg-navy px-6 py-10 text-white sm:px-10 lg:min-h-dvh lg:w-[43%] lg:px-14 xl:px-16"
      >
        <div className="mx-auto flex w-full max-w-lg flex-col gap-6 lg:mx-0">
          <Link
            href="/"
            aria-label="Nalara, beranda"
            className="inline-flex w-fit items-center gap-1.5 rounded-md font-display text-lg font-extrabold tracking-tight text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-butter sm:text-xl"
          >
            <span>nalara</span>
            <span aria-hidden="true" className="inline-block size-2 translate-y-0.5 rounded-full bg-butter" />
          </Link>
          <p className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Satu langkah lagi sebelum mulai berlatih.
          </p>
          <ul aria-label="Pilihan penguji AI" className="flex flex-wrap gap-3">
            {EXAMINERS.map((role) => (
              <li key={role} className="rounded-full bg-butter px-5 py-2 text-base font-semibold text-ink">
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
