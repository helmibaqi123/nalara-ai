"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
} from "react";

import styles from "./toast.module.css";
import type { ToastRecord, ToastVariant } from "./types";

function subscribeReducedMotion(onStoreChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

const getReducedMotionSnapshot = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
const getReducedMotionServerSnapshot = () => false;

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    badgeBg: string;
    progressBg: string;
    statusLabel: string;
    urgent: boolean;
  }
> = {
  success: {
    badgeBg: "bg-success",
    progressBg: "bg-success",
    statusLabel: "Berhasil",
    urgent: false,
  },
  info: {
    badgeBg: "bg-navy",
    progressBg: "bg-navy",
    statusLabel: "Informasi",
    urgent: false,
  },
  warning: {
    badgeBg: "bg-warning",
    progressBg: "bg-warning",
    statusLabel: "Peringatan",
    urgent: true,
  },
  error: {
    badgeBg: "bg-danger",
    progressBg: "bg-danger",
    statusLabel: "Kesalahan",
    urgent: true,
  },
};

function StatusIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
        <path
          d="M3.5 8.2L6.5 11.2L12.5 5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === "info") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
        <path
          d="M8 7.2v4.3M8 4.5h.01"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === "warning") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
        <path
          d="M8 4.4v4.4M8 11.6h.01"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
      <path
        d="M8 4.4v4.4M8 11.6h.01"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

type ToastItemProps = {
  toast: ToastRecord;
  onDismiss: (id: string) => void;
  /** Tema permukaan efektif (`"light"` atau `"navy"`). */
  surfaceTheme?: "light" | "navy";
};

export function ToastItem({ toast, onDismiss, surfaceTheme = "light" }: ToastItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const actionBusyRef = useRef(false);
  const [pausedResetKey, setPausedResetKey] = useState<number | null>(null);
  const manuallyPaused = pausedResetKey === toast.timerResetKey;
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const resolvedTheme =
    toast.appearance === "auto" ? surfaceTheme : toast.appearance;
  const isNavy = resolvedTheme === "navy";

  const detailId = useId();
  const progressRef = useRef<HTMLDivElement | null>(null);
  const remainingMsRef = useRef<number>(toast.duration ?? 0);
  const startedAtRef = useRef<number | null>(null);
  const lastSyncRef = useRef<{ resetKey: number; duration: number | null }>({
    resetKey: toast.timerResetKey,
    duration: toast.duration,
  });

  const hasTimer = toast.duration !== null && toast.duration > 0;
  const hasExpandableContent = Boolean(toast.description) || toast.actions.length > 0;
  const isPaused = hovered || focused || expanded || manuallyPaused || toast.closing;

  useEffect(() => {
    const syncChanged =
      lastSyncRef.current.resetKey !== toast.timerResetKey ||
      lastSyncRef.current.duration !== toast.duration;

    if (syncChanged) {
      lastSyncRef.current = {
        resetKey: toast.timerResetKey,
        duration: toast.duration,
      };
      remainingMsRef.current = toast.duration ?? 0;
      startedAtRef.current = null;
    }

    const totalDuration = toast.duration;
    if (!totalDuration || totalDuration <= 0 || toast.closing) {
      return;
    }

    const bar = progressRef.current;

    if (isPaused) {
      if (startedAtRef.current !== null) {
        const elapsed = performance.now() - startedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        startedAtRef.current = null;
      }

      if (bar) {
        const ratio = Math.max(0, Math.min(1, remainingMsRef.current / totalDuration));
        bar.style.transition = "none";
        bar.style.transform = `scaleX(${ratio})`;
      }
      return;
    }

    const remaining = remainingMsRef.current;
    if (remaining <= 0) {
      const immediateTimer = window.setTimeout(() => onDismiss(toast.id), 0);
      return () => window.clearTimeout(immediateTimer);
    }

    startedAtRef.current = performance.now();
    const timeoutId = window.setTimeout(() => {
      remainingMsRef.current = 0;
      startedAtRef.current = null;
      onDismiss(toast.id);
    }, remaining);

    let rafId = 0;
    if (bar) {
      const startRatio = Math.max(0, Math.min(1, remaining / totalDuration));
      bar.style.transition = "none";
      bar.style.transform = `scaleX(${startRatio})`;

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(() => {
          // Pastikan frame awal terbaca sebelum memulai animasi linear hingga habis.
          void bar.offsetWidth;
          bar.style.transition = `transform ${remaining}ms linear`;
          bar.style.transform = "scaleX(0)";
        });
      }
    }

    return () => {
      window.clearTimeout(timeoutId);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (startedAtRef.current !== null) {
        const elapsed = performance.now() - startedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        startedAtRef.current = null;
      }
    };
  }, [
    isPaused,
    onDismiss,
    prefersReducedMotion,
    toast.closing,
    toast.duration,
    toast.id,
    toast.timerResetKey,
  ]);

  const variantStyle = VARIANT_STYLES[toast.variant];

  function handleBlurCapture(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  }

  const controlButtonClass = isNavy
    ? "flex size-8 cursor-pointer items-center justify-center rounded-full text-[#d0d7e3] transition hover:bg-navy-hover hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-butter"
    : "flex size-8 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-navy-tint hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy";

  return (
    <li
      role={variantStyle.urgent ? "alert" : "status"}
      aria-live={variantStyle.urgent ? "assertive" : "polite"}
      aria-atomic="true"
      data-closing={toast.closing ? "true" : "false"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={handleBlurCapture}
      className={`${styles.toastCard} ${isNavy ? styles.toastNavy : styles.toastLight}`}
    >
      <div className={`${styles.toastInner} flex items-center gap-3 px-3.5 py-2.5`}>
        <span
          aria-hidden="true"
          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-white ${variantStyle.badgeBg}`}
        >
          <StatusIcon variant={toast.variant} />
        </span>

        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-semibold leading-snug break-words ${
              isNavy ? "text-cream" : "text-ink"
            }`}
          >
            <span className="sr-only">{variantStyle.statusLabel}: </span>
            {toast.title}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {hasTimer && (
            <button
              type="button"
              onClick={() =>
                setPausedResetKey((prev) =>
                  prev === toast.timerResetKey ? null : toast.timerResetKey,
                )
              }
              aria-pressed={manuallyPaused}
              aria-label={
                manuallyPaused
                  ? "Lanjutkan hitung mundur notifikasi"
                  : "Jeda hitung mundur notifikasi"
              }
              className={controlButtonClass}
            >
              {manuallyPaused ? (
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-3.5">
                  <path d="M5.5 3.8v8.4L12 8 5.5 3.8Z" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-3.5">
                  <rect x="4.5" y="4" width="2.2" height="8" rx="0.8" />
                  <rect x="9.3" y="4" width="2.2" height="8" rx="0.8" />
                </svg>
              )}
            </button>
          )}

          {hasExpandableContent && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-controls={detailId}
              aria-label={expanded ? "Tutup detail notifikasi" : "Lihat detail notifikasi"}
              className={controlButtonClass}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${
                  expanded ? "rotate-180" : ""
                }`}
              >
                <path
                  d="m4 6 4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          {toast.dismissible && (
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className={controlButtonClass}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4">
                <path
                  d="m4.5 4.5 7 7m0-7-7 7"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {hasExpandableContent && (
        <div
          id={detailId}
          aria-hidden={!expanded}
          className={`${styles.toastInner} grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none ${
            expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`border-t px-3.5 pt-2.5 pb-3 pl-[3.25rem] ${
                isNavy ? "border-navy-hover" : "border-warm-border"
              }`}
            >
              {toast.description && (
                <p
                  className={`text-[0.8125rem] leading-relaxed ${
                    isNavy ? "text-[#d0d7e3]" : "text-muted"
                  }`}
                >
                  {toast.description}
                </p>
              )}

              {toast.actions.length > 0 && (
                <div className={`flex flex-wrap gap-2 ${toast.description ? "mt-2.5" : ""}`}>
                  {toast.actions.map((action, index) => (
                    <button
                      key={`${action.label}-${index}`}
                      type="button"
                      disabled={actionBusy}
                      aria-busy={actionBusy}
                      tabIndex={expanded ? 0 : -1}
                      onClick={async () => {
                        if (actionBusyRef.current) return;
                        actionBusyRef.current = true;
                        setActionBusy(true);
                        try {
                          await action.onClick();
                        } finally {
                          actionBusyRef.current = false;
                          setActionBusy(false);
                          if (action.closeOnClick !== false) {
                            onDismiss(toast.id);
                          }
                        }
                      }}
                      className={
                        isNavy
                          ? "inline-flex min-h-8 cursor-pointer items-center rounded-full bg-butter px-3.5 py-1 text-xs font-bold text-navy-deep transition hover:bg-[#f9ebad] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter"
                          : "inline-flex min-h-8 cursor-pointer items-center rounded-full bg-navy px-3.5 py-1 text-xs font-semibold text-white transition hover:bg-navy-dark disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      }
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {hasTimer && (
        <div
          className={`${styles.toastInner} h-[3px] w-full ${
            isNavy ? "bg-[#243456]" : "bg-navy-tint"
          }`}
          aria-hidden="true"
        >
          <div
            ref={progressRef}
            className={`h-full w-full origin-left ${variantStyle.progressBg}`}
          />
        </div>
      )}
    </li>
  );
}
