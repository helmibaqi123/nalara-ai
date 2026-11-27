"use client";

import { useEffect } from "react";

/** Paksa scroll ke paling atas saat komponen mount — fix untuk scroll restoration bug Next.js App Router */
export function ScrollToTop() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return null;
}
