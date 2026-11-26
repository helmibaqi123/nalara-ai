import type { UploadViewProps } from "@/components/types";

export function UploadView({ busy, error, onRetry }: UploadViewProps) {
  return (
    <section
      aria-label="Mengunggah rekaman presentasi"
      className="animate-fade-up mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-[1.5rem] border border-warm-border bg-white p-7 text-center shadow-[0_10px_30px_rgba(32,37,52,0.05)] sm:p-10"
    >
      <h2 className="font-display text-2xl font-extrabold text-ink">
        {busy ? "Menyimpan rekaman presentasi..." : "Rekaman belum terunggah"}
      </h2>

      <p role="status" className="text-sm leading-relaxed text-muted">
        {busy
          ? "Rekaman suaramu sedang diunggah dengan aman sebelum diproses ke tahap tanya jawab."
          : "Rekamanmu tetap aman tersimpan di browser. Tekan tombol di bawah untuk mengulang unggahan tanpa merekam ulang."}
      </p>

      {error && (
        <p
          role="alert"
          className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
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
