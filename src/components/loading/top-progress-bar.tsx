"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type Listener = (active: boolean) => void;

const listeners = new Set<Listener>();

function emitNavigationState(active: boolean) {
  for (const listener of listeners) {
    listener(active);
  }
}

/** Memberi tahu top progress bar saat navigasi programatik (router.push/replace) dimulai. */
export function startNavigationProgress(): void {
  emitNavigationState(true);
}

function isModifiedEvent(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

/** Top progress bar global untuk navigasi antarrute yang mengikuti proses aktual tanpa jeda buatan. */
export function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname ?? ""}?${searchParams?.toString() ?? ""}`;
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    listeners.add(setNavigating);
    return () => {
      listeners.delete(setNavigating);
    };
  }, []);

  // Hentikan segera begitu rute tujuan selesai dirender oleh Next.js.
  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setNavigating(false);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [routeKey]);

  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (event.defaultPrevented || isModifiedEvent(event)) return;
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("aria-disabled") === "true") return;
      if (anchor.target && anchor.target !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) return;

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }

      setNavigating(true);
    }

    function handlePopState() {
      setNavigating(true);
    }

    function handlePageShow() {
      setNavigating(false);
    }

    document.addEventListener("click", handleDocumentClick);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  if (!navigating) return null;

  return (
    <div
      role="progressbar"
      aria-label="Memuat halaman"
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] overflow-hidden bg-navy-tint/85"
    >
      <span className="animate-indeterminate absolute inset-y-0 left-0 w-2/5 rounded-full bg-navy" />
    </div>
  );
}
