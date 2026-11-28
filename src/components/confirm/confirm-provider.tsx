"use client";

// Modal konfirmasi berdesain (pengganti window.confirm). Gaya dari dialog desain frontend
// (DeleteSessionDialog / FinishPresentationDialog); di HP tampil sebagai lembar dari bawah.
// Pemakaian: const confirm = useConfirm(); if (!(await confirm({ ... }))) return;
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** "danger" = tombol konfirmasi merah untuk aksi yang tidak bisa dibatalkan. */
  tone?: "default" | "danger";
};

export type LeaveGuardPrompt = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
};

type Pending = ConfirmOptions;

type LeaveGuardApi = {
  setGuard: (id: string, prompt: LeaveGuardPrompt | null) => void;
  hasActiveGuard: () => boolean;
  confirmLeave: () => Promise<boolean>;
};

const ConfirmContext = createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null);
const LeaveGuardContext = createContext<LeaveGuardApi | null>(null);

export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm harus dipakai di dalam ConfirmProvider.");
  return confirm;
}

/** Mendaftarkan dialog konfirmasi saat pengguna hendak meninggalkan halaman dengan progres yang belum selesai. */
export function useRegisterLeaveGuard(prompt: LeaveGuardPrompt | null) {
  const api = useContext(LeaveGuardContext);
  const id = useId();

  useEffect(() => {
    if (!api) return;
    api.setGuard(id, prompt);
    return () => {
      api.setGuard(id, null);
    };
  }, [api, id, prompt]);
}

const NOOP_LEAVE_NAVIGATION = {
  hasActiveLeaveGuard: () => false,
  confirmLeave: async () => true,
};

/** Memeriksa dan meminta konfirmasi jika ada progres aktif sebelum navigasi antarrute. */
export function useConfirmNavigation() {
  const api = useContext(LeaveGuardContext);
  return useMemo(
    () =>
      api
        ? {
            hasActiveLeaveGuard: api.hasActiveGuard,
            confirmLeave: api.confirmLeave,
          }
        : NOOP_LEAVE_NAVIGATION,
    [api],
  );
}

function ConfirmDialog({ pending, onClose }: { pending: Pending; onClose: (value: boolean) => void }) {
  const titleId = useId();
  const descId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const danger = pending.tone === "danger";

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Fokus awal ke tombol batal: menekan Enter tidak langsung menjalankan aksi berbahaya.
    cancel.current?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(false);
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>("button");
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4" onClick={() => onClose(false)}>
      <div aria-hidden="true" className="animate-fade-in absolute inset-0 bg-ink/50 backdrop-blur-xs" />
      <div
        ref={panel}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={pending.description ? descId : undefined}
        onClick={(event) => event.stopPropagation()}
        className="animate-sheet-up sm:animate-pop-in relative w-full max-w-lg rounded-t-[28px] bg-white px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-ink shadow-[0_-12px_40px_rgba(25,38,64,0.18)] sm:rounded-[24px] sm:p-8 sm:shadow-[0_20px_50px_rgba(25,38,64,0.25)]"
      >
        <span aria-hidden="true" className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-warm-border sm:hidden" />
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className={`grid size-11 shrink-0 place-items-center rounded-full ${danger ? "bg-[#F7E0DE] text-[#B3261E]" : "bg-navy-tint text-navy"}`}
          >
            {danger ? (
              <svg viewBox="0 0 24 24" fill="none" className="size-5">
                <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" className="size-5">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-xl font-extrabold tracking-tight break-words text-ink sm:text-2xl">
              {pending.title}
            </h2>
            {pending.description && (
              <p id={descId} className="mt-2 text-base leading-relaxed text-muted">
                {pending.description}
              </p>
            )}
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancel}
            type="button"
            onClick={() => onClose(false)}
            className="press inline-flex min-h-12 items-center justify-center rounded-full border-[1.5px] border-warm-border px-7 text-base font-semibold text-ink hover:bg-cream"
          >
            {pending.cancelLabel ?? "Batal"}
          </button>
          <button
            type="button"
            onClick={() => onClose(true)}
            className={`press inline-flex min-h-12 items-center justify-center rounded-full px-7 text-base font-semibold text-white ${
              danger ? "bg-[#B3261E] hover:bg-[#9c2218]" : "bg-navy hover:bg-navy-dark"
            }`}
          >
            {pending.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const guardsRef = useRef<Map<string, LeaveGuardPrompt>>(new Map());

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        const previous = resolverRef.current;
        resolverRef.current = resolve;
        previous?.(false);
        setPending(options);
      }),
    [],
  );

  const close = useCallback((value: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setPending(null);
    resolve?.(value);
  }, []);

  const leaveGuardApi = useMemo<LeaveGuardApi>(
    () => ({
      setGuard: (id, prompt) => {
        if (prompt) guardsRef.current.set(id, prompt);
        else guardsRef.current.delete(id);
      },
      hasActiveGuard: () => guardsRef.current.size > 0,
      confirmLeave: async () => {
        const entries = Array.from(guardsRef.current.values());
        const active = entries[entries.length - 1];
        if (!active) return true;
        return confirm({
          title: active.title,
          description: active.description,
          confirmLabel: active.confirmLabel ?? "Tinggalkan halaman",
          cancelLabel: active.cancelLabel ?? "Tetap di sini",
          tone: active.tone ?? "danger",
        });
      },
    }),
    [confirm],
  );

  return (
    <ConfirmContext.Provider value={confirm}>
      <LeaveGuardContext.Provider value={leaveGuardApi}>
        {children}
        {pending && <ConfirmDialog pending={pending} onClose={close} />}
      </LeaveGuardContext.Provider>
    </ConfirmContext.Provider>
  );
}
