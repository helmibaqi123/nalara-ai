// Pesan satu baris untuk memuat, gagal, atau keadaan khusus. Gaya mengikuti kartu putih desain frontend.
import Link from "next/link";

import type { StatusViewProps } from "@/components/types";

const ACTION =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-6 text-base font-semibold text-white transition hover:bg-navy-dark";

export function StatusView({ message, tone, busy = false, action }: StatusViewProps) {
  return (
    <section className="animate-fade-up mx-auto flex w-full max-w-xl flex-col items-center gap-5 rounded-[28px] bg-white px-6 py-9 text-center shadow-[0_8px_24px_rgba(30,36,51,0.06)] sm:px-10">
      {busy && (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 animate-spin text-navy motion-reduce:animate-none">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
          <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      <p role={tone} className={`text-lg ${tone === "alert" ? "text-[#7a1a14]" : "text-ink"}`}>
        {message}
      </p>
      {action?.href && (
        <Link href={action.href} className={ACTION}>
          {action.label}
        </Link>
      )}
      {action?.onAction && !action.href && (
        <button type="button" onClick={action.onAction} className={ACTION}>
          {action.label}
        </button>
      )}
    </section>
  );
}
