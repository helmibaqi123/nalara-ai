export type MicErrorKind =
  | "unsupported"
  | "permission_denied"
  | "device_missing"
  | "device_busy"
  | "device_disconnected";

type MicrophoneErrorStateProps = {
  kind: MicErrorKind;
  customMessage?: string | null;
  onRetry?: () => void;
  onReload?: () => void;
};

export function MicrophoneErrorState({
  kind,
  customMessage,
  onRetry,
  onReload,
}: MicrophoneErrorStateProps) {
  if (kind === "unsupported") {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span
          aria-hidden="true"
          className="inline-flex size-11 items-center justify-center rounded-full bg-cream text-navy"
        >
          <svg viewBox="0 0 24 24" fill="none" className="size-6">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
            <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </span>

        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-2xl font-extrabold text-ink sm:text-[1.75rem]">
            Browser ini belum bisa merekam.
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            {customMessage ??
              "Gunakan Chrome, Edge, atau Safari versi terbaru agar mikrofon dan perekaman audio dapat berjalan."}
          </p>
        </div>
      </div>
    );
  }

  if (kind === "permission_denied") {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span
          aria-hidden="true"
          className="inline-flex size-11 items-center justify-center rounded-full bg-cream text-navy"
        >
          <svg viewBox="0 0 24 24" fill="none" className="size-6">
            <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </span>

        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-2xl font-extrabold text-ink sm:text-[1.75rem]">
            Mic belum diizinkan.
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            {customMessage ??
              "Izinkan akses mikrofon melalui pengaturan situs di browser, lalu coba lagi atau muat ulang halaman."}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Coba lagi
            </button>
          )}
          {onReload && (
            <button
              type="button"
              onClick={onReload}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-warm-border bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Muat ulang
            </button>
          )}
        </div>
      </div>
    );
  }

  const titles: Record<Exclude<MicErrorKind, "unsupported" | "permission_denied">, string> = {
    device_missing: "Mikrofon tidak ditemukan.",
    device_busy: "Mikrofon tidak bisa diakses.",
    device_disconnected: "Koneksi mikrofon terputus.",
  };

  const descriptions: Record<Exclude<MicErrorKind, "unsupported" | "permission_denied">, string> = {
    device_missing: "Pastikan mikrofon atau headset sudah terhubung ke perangkatmu, lalu coba lagi.",
    device_busy: "Mikrofon mungkin sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.",
    device_disconnected: "Perangkat mikrofon terputus saat pengujian. Hubungkan kembali lalu uji ulang.",
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span
        aria-hidden="true"
        className="inline-flex size-11 items-center justify-center rounded-full bg-red-50 text-red-700"
      >
        <svg viewBox="0 0 24 24" fill="none" className="size-6">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
          <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>

      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-[1.75rem]">
          {titles[kind]}
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {customMessage ?? descriptions[kind]}
        </p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}
