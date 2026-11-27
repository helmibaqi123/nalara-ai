"use client";

import { useState, useSyncExternalStore } from "react";

import { ParticleWave } from "@/components/landing/ParticleWave";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function AuthWaveBackdrop() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const isPaused = userPaused ?? prefersReducedMotion;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 opacity-65">
        <ParticleWave speed={isPaused ? 0 : 0.28} density={0.75} amplitude={0.6} />
      </div>

      {/* Masker gradien agar judul dan label penguji tetap terbaca jelas */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_35%_48%,rgba(59,81,131,0.88)_0%,rgba(59,81,131,0.58)_55%,rgba(25,38,64,0.72)_100%)]"
      />

      <button
        type="button"
        onClick={() => setUserPaused(!isPaused)}
        aria-pressed={isPaused}
        aria-label={isPaused ? "Putar animasi latar" : "Jeda animasi latar"}
        className="pointer-events-auto absolute right-4 bottom-4 z-20 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 bg-navy-deep/70 px-3.5 py-2 text-xs font-medium text-white/85 backdrop-blur-xs transition hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter"
      >
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${isPaused ? "bg-white/50" : "bg-butter"}`}
        />
        <span>{isPaused ? "Putar animasi" : "Jeda animasi"}</span>
      </button>
    </div>
  );
}
