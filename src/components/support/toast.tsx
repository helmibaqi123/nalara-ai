"use client";

export type ToastTone = "success" | "info" | "error";
export type ToastItem = { id: string; tone: ToastTone; message: string };

const ICON: Record<ToastTone, { bg: string; glyph: React.ReactNode }> = {
  success: {
    bg: "bg-[#2F6B3A]",
    glyph: <path d="M7 12.5l3.2 3.2L17 9" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  },
  info: {
    bg: "bg-navy",
    glyph: (
      <>
        <circle cx="12" cy="7.5" r="1.4" fill="white" />
        <path d="M12 11v6" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  error: {
    bg: "bg-[#B3261E]",
    glyph: (
      <>
        <path d="M12 6.5v6.5" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="12" cy="17" r="1.4" fill="white" />
      </>
    ),
  },
};

export function Toast({ tone, message, onClose }: { tone: ToastTone; message: string; onClose?: () => void }) {
  const icon = ICON[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="flex w-full items-center gap-3.5 rounded-[24px] bg-white py-3 pr-3 pl-4 shadow-[0_8px_24px_rgba(30,36,51,0.12)]"
    >
      <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full ${icon.bg}`}>
        <svg viewBox="0 0 24 24" className="size-5">
          {icon.glyph}
        </svg>
      </span>
      <p className="flex-1 text-base font-semibold text-ink">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** Tumpukan toast di pojok kanan atas. */
// ponytail: belum ada provider/hook global; pemanggil kelola daftar toast sendiri. Tambah context kalau dipakai di banyak halaman.
export function ToastStack({ toasts, onClose }: { toasts: ToastItem[]; onClose: (id: string) => void }) {
  return (
    <div className="pointer-events-none fixed top-4 right-4 left-4 z-50 flex flex-col items-end gap-3 sm:left-auto sm:w-[26rem]">
      {toasts.map((t) => (
        <div key={t.id} className="animate-fade-up pointer-events-auto w-full">
          <Toast tone={t.tone} message={t.message} onClose={() => onClose(t.id)} />
        </div>
      ))}
    </div>
  );
}
