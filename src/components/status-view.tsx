// Pesan satu baris untuk memuat, gagal, atau keadaan khusus. Gaya mengikuti kartu putih desain frontend.
import Link from "next/link";

import { IndeterminateBar } from "@/components/progress-bar";
import type { StatusViewProps } from "@/components/types";

const ACTION =
  "press inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-7 text-base font-semibold text-white hover:bg-navy-dark max-sm:w-full";

export function StatusView({ message, tone, busy = false, action }: StatusViewProps) {
  const alert = tone === "alert";
  return (
    <section className="animate-fade-up mx-auto flex w-full max-w-xl flex-col items-center gap-5 rounded-[24px] bg-white px-6 py-9 text-center shadow-[0_8px_24px_rgba(30,36,51,0.06)] sm:px-10">
      {busy ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-9 animate-spin text-navy motion-reduce:animate-none">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
          <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      ) : (
        <span
          aria-hidden="true"
          className={`grid size-14 place-items-center rounded-full ${alert ? "bg-[#F7E0DE] text-[#B3261E]" : "bg-navy-tint text-navy"}`}
        >
          <svg viewBox="0 0 24 24" fill="none" className="size-6">
            {alert ? (
              <>
                <path d="M12 4 3 20h18L12 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M12 10v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </>
            )}
          </svg>
        </span>
      )}
      <p role={tone} className={`text-base ${alert ? "text-[#7a1a14]" : "text-ink"}`}>
        {message}
      </p>
      {busy && <IndeterminateBar className="max-w-xs" />}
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
