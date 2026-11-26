"use client";

import { useState } from "react";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { ProfileView } from "@/components/profile/profile-view";
import type { ProfileData } from "@/components/profile/types";

const MOCK_PROFILE: ProfileData = {
  displayName: "Rina Oktaviani",
  email: "rina@kampus.ac.id",
  avatarUrl: null,
  authProviderLabel: "Google",
  consentComplete: true,
};

export function ProfilPreview() {
  const [mode, setMode] = useState<"default" | "missing" | "loading" | "error">("default");
  const [simulateDeleteError, setSimulateDeleteError] = useState(false);

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Profil:</span>
        <div className="flex flex-wrap items-center gap-2">
          {(["default", "missing", "loading", "error"] as const).map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => setMode(next)}
              className={`rounded-lg border px-3 py-1 font-medium ${
                mode === next
                  ? "border-navy bg-navy text-white"
                  : "border-warm-border text-ink"
              }`}
            >
              {next}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSimulateDeleteError((v) => !v)}
            className="rounded-lg border border-warm-border px-3 py-1 font-medium text-ink"
          >
            Simulasi gagal hapus ({simulateDeleteError ? "ya" : "tidak"})
          </button>
        </div>
      </div>

      <AppNavbar activePath="/profil" />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <ProfileView
          profile={mode === "missing" || mode === "error" ? null : MOCK_PROFILE}
          loading={mode === "loading"}
          error={mode === "error" ? "Gagal memuat data akun. Periksa koneksimu lalu coba lagi." : null}
          onRetry={() => setMode("default")}
          onDeleteAccount={async () => {
            if (simulateDeleteError) {
              return { ok: false, error: "Gagal menghapus akun. Coba lagi nanti." };
            }
            return { ok: true };
          }}
        />
      </main>
    </div>
  );
}
