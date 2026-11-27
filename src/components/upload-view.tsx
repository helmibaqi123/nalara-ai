import type { UploadViewProps } from "@/components/types";

export function UploadView({ busy, error, onRetry }: UploadViewProps) {
  return (
    <section
      aria-label="Mengunggah rekaman presentasi"
      className="animate-fade-up mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-[1.5rem] border border-warm-border bg-white p-7 text-center shadow-[0_10px_30px_rgba(32,37,52,0.05)] sm:p-10"
    >
      {busy && (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 animate-spin text-navy motion-reduce:animate-none">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
          <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      <p role="status" className="font-display text-2xl font-extrabold text-ink">
        {busy ? "Mengunggah rekaman..." : "Rekaman belum terunggah."}
      </p>

      {error && (
        <p role="alert" className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {!busy && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Coba unggah lagi
        </button>
      )}
    </section>
  );
}
