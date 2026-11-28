"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { consumeClientFlashToast } from "@/lib/toast-flash";

import { ToastItem } from "./toast-item";
import { addOrUpdateToast, markToastClosing, patchToast, removeToastById } from "./toast-store";
import type { ToastApi, ToastOptions, ToastRecord, ToastUpdateOptions } from "./types";

const EXIT_DURATION_MS = 220;

function parseRgbaLuminance(color: string): { luminance: number; alpha: number } | null {
  const match = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/i);
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const rawAlpha = match[4];
  const alpha = rawAlpha
    ? rawAlpha.endsWith("%")
      ? Number.parseFloat(rawAlpha) / 100
      : Number(rawAlpha)
    : 1;
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) || Number.isNaN(alpha)) {
    return null;
  }
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return { luminance, alpha };
}

function detectViewportSurfaceTheme(viewport: HTMLElement | null): "light" | "navy" {
  if (!viewport || typeof document === "undefined" || typeof document.elementsFromPoint !== "function") {
    return "light";
  }
  const rect = viewport.getBoundingClientRect();
  const probeX = Math.min(window.innerWidth - 24, Math.max(24, rect.left + rect.width / 2));
  const probeY = Math.min(window.innerHeight - 24, Math.max(20, rect.top + 24));
  const stack = document.elementsFromPoint(probeX, probeY);

  for (const el of stack) {
    if (viewport.contains(el)) continue;
    const bg = window.getComputedStyle(el).backgroundColor;
    const parsed = parseRgbaLuminance(bg);
    if (parsed && parsed.alpha > 0.25) {
      return parsed.luminance < 0.42 ? "navy" : "light";
    }
  }
  return "light";
}

const NOOP_TOAST_API: ToastApi = {
  show: () => "",
  success: () => "",
  info: () => "",
  warning: () => "",
  error: () => "",
  update: () => {},
  dismiss: () => {},
  clear: () => {},
};

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Provider notifikasi global untuk seluruh halaman Nalara.
 * Dipasang di root layout agar notifikasi tetap terjaga saat perpindahan halaman client-side.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const [surfaceTheme, setSurfaceTheme] = useState<"light" | "navy">("light");
  const counterRef = useRef(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const exitTimersRef = useRef<Map<string, number>>(new Map());

  const scheduleRemoval = useCallback((id: string) => {
    if (exitTimersRef.current.has(id)) return;
    const exitDelay =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : EXIT_DURATION_MS;

    const timer = window.setTimeout(() => {
      exitTimersRef.current.delete(id);
      setToasts((prev) => removeToastById(prev, id));
    }, exitDelay);
    exitTimersRef.current.set(id, timer);
  }, []);

  useEffect(() => {
    const timers = exitTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  useEffect(() => {
    for (const toast of toasts) {
      if (toast.closing) {
        scheduleRemoval(toast.id);
      }
    }
  }, [scheduleRemoval, toasts]);

  useEffect(() => {
    if (toasts.length === 0) return;

    let frameId = 0;
    const syncSurface = () => {
      frameId = 0;
      setSurfaceTheme(detectViewportSurfaceTheme(viewportRef.current));
    };
    const scheduleSync = () => {
      if (frameId !== 0) return;
      frameId = window.requestAnimationFrame(syncSurface);
    };

    scheduleSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [toasts.length]);

  const dismiss = useCallback(
    (id: string) => {
      setToasts((prev) => markToastClosing(prev, id));
      scheduleRemoval(id);
    },
    [scheduleRemoval],
  );

  const clear = useCallback(() => {
    for (const timer of exitTimersRef.current.values()) {
      window.clearTimeout(timer);
    }
    exitTimersRef.current.clear();
    setToasts([]);
  }, []);

  const show = useCallback((options: ToastOptions): string => {
    if (options.id) {
      const existingExitTimer = exitTimersRef.current.get(options.id);
      if (existingExitTimer !== undefined) {
        window.clearTimeout(existingExitTimer);
        exitTimersRef.current.delete(options.id);
      }
    }

    counterRef.current += 1;
    const generatedId = `nalara-toast-${counterRef.current}`;
    let resolvedId = options.id ?? generatedId;

    setToasts((prev) => {
      const result = addOrUpdateToast(prev, options, generatedId, Date.now());
      resolvedId = result.id;
      return result.next;
    });

    return resolvedId;
  }, []);

  const update = useCallback((id: string, options: ToastUpdateOptions) => {
    const existingExitTimer = exitTimersRef.current.get(id);
    if (existingExitTimer !== undefined) {
      window.clearTimeout(existingExitTimer);
      exitTimersRef.current.delete(id);
    }

    setToasts((prev) => patchToast(prev, id, options, Date.now()));
  }, []);

  // Konsumsi notifikasi flash satu-kali yang dibawa redirect penuh (login, logout, hapus akun).
  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const flash = consumeClientFlashToast();
      if (flash) show(flash);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [pathname, show]);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (title, options) => show({ ...options, title, variant: "success" }),
      info: (title, options) => show({ ...options, title, variant: "info" }),
      warning: (title, options) => show({ ...options, title, variant: "warning" }),
      error: (title, options) => show({ ...options, title, variant: "error" }),
      update,
      dismiss,
      clear,
    }),
    [clear, dismiss, show, update],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        ref={viewportRef}
        data-toast-viewport="true"
        aria-label="Notifikasi aplikasi"
        className="pointer-events-none fixed inset-x-3 top-3 z-[70] flex flex-col items-end gap-2.5 sm:inset-x-auto sm:top-5 sm:right-5 sm:w-[min(25rem,calc(100vw-2.5rem))]"
      >
        {toasts.length > 0 && (
          <ul className="flex w-full flex-col gap-2.5">
            {toasts.map((toast) => (
              <ToastItem
                key={toast.id}
                toast={toast}
                onDismiss={dismiss}
                surfaceTheme={surfaceTheme}
              />
            ))}
          </ul>
        )}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Hook untuk menampilkan, memperbarui, atau menutup notifikasi toast dari komponen client mana pun.
 */
export function useToast(): ToastApi {
  return useContext(ToastContext) ?? NOOP_TOAST_API;
}
