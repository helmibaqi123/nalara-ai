import { IndeterminateBar } from "@/components/progress-bar";
import type { UploadViewProps } from "@/components/types";

export function UploadView({ busy, error, onRetry }: UploadViewProps) {
  return (
    <section
      aria-label="Mengunggah rekaman presentasi"
      className="animate-fade-up mx-auto flex w-full max-w-2xl flex-col items-center gap-5 rounded-[24px] bg-white px-6 py-8 text-center shadow-[0_8px_24px_rgba(30,36,51,0.06)] sm:px-10 sm:py-10"
    >
      <span
        aria-hidden="true"
        className={`grid size-20 place-items-center rounded-full ${busy ? "bg-navy-tint text-navy" : "bg-[#F7E0DE] text-[#B3261E]"}`}
      >
        <svg viewBox="0 0 24 24" fill="none" className={`size-9 ${busy ? "animate-bounce motion-reduce:animate-none" : ""}`}>
          <path d="M12 16V4m0 0-5 5m5-5 5 5M5 20h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p role="status" className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        {busy ? "Mengunggah rekaman..." : "Rekaman belum terunggah."}
      </p>
      {busy && <IndeterminateBar className="max-w-sm" />}

      {error && (
        <p role="alert" className="w-full rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
          {error}
        </p>
      )}

      {!busy && (
        <button
          type="button"
          onClick={onRetry}
          className="press inline-flex min-h-12 w-full items-center justify-center rounded-full bg-navy px-6 text-base font-semibold text-white hover:bg-navy-dark sm:w-auto sm:px-10"
        >
          Coba unggah lagi
        </button>
      )}
    </section>
  );
}
