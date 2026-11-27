"use client";

import { useState } from "react";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import type { DashboardData, DashboardSessionItem } from "@/components/dashboard/types";
import { ProfileView } from "@/components/profile/profile-view";
import type { AspectTrend, ProfileData } from "@/components/profile/types";

const PROFILE: ProfileData = {
  displayName: "Rina Aprilia",
  email: "rina@kampus.ac.id",
  avatarUrl: null,
  authProviderLabel: "Google",
  consentComplete: true,
  institution: "Universitas Negeri Jakarta",
  studyProgram: "Teknik Informatika",
};

const session = (
  id: string,
  date: string,
  status: DashboardSessionItem["status"],
  score: number | null,
  theme: string,
  role: string,
  event: string,
): DashboardSessionItem => ({
  id,
  status,
  createdAt: `${date}T09:00:00+07:00`,
  totalScore: score,
  themeLabel: theme,
  roleLabel: role,
  eventTypeLabel: event,
  eventTypeId: event,
  contentVersion: "v1",
});

const SESSIONS: DashboardSessionItem[] = [
  session("s6", "2026-11-24", "qa_in_progress", null, "Pendidikan", "Dosen penguji", "Presentasi kelas"),
  session("s5", "2026-11-24", "completed", 72, "Teknik", "Juri lomba", "Lomba"),
  session("s4", "2026-11-21", "completed", 66, "Pendidikan", "Dosen penguji", "Sidang akhir"),
  session("s3", "2026-11-18", "completed", 61, "Ekonomi", "Profesional", "Presentasi kelas"),
  session("s2", "2026-11-15", "completed", 55, "Teknik", "Teman sebaya", "Seminar proposal"),
];

const DASHBOARD: DashboardData = {
  displayName: PROFILE.displayName,
  quota: { usedLast24h: 1, dailyLimit: 3, resetsAt: "2026-11-27T14:20:00+07:00" },
  resumableSession: {
    id: "s6",
    status: "qa_in_progress",
    stageLabel: "Tanya jawab",
    createdAt: "2026-11-24T09:00:00+07:00",
    qaAnsweredCount: 2,
    qaTargetCount: 4,
  },
  latestScore: {
    sessionId: "s5",
    score: 72,
    roleLabel: "Juri lomba",
    themeLabel: "Teknik",
    eventTypeLabel: "Lomba",
    createdAt: "2026-11-24T09:00:00+07:00",
    deltaFromPrevious: 6,
  },
  improvementAspects: [
    { aspectId: "data", label: "Jawaban berbasis data", score: 50, isEstimate: false },
    { aspectId: "pace", label: "Kecepatan bicara", score: 58, isEstimate: false },
    { aspectId: "coverage", label: "Cakupan materi", score: 60, isEstimate: false },
    { aspectId: "clarity", label: "Kejelasan struktur", score: 74, isEstimate: false },
  ],
  recentSessions: SESSIONS,
  hasAnySession: true,
};

const DATES = ["2026-11-04", "2026-11-10", "2026-11-15", "2026-11-20", "2026-11-24"];
const trend = (aspectId: string, label: string, scores: number[]): AspectTrend => ({
  aspectId,
  label,
  points: scores.map((score, i) => ({ date: `${DATES[i]}T09:00:00+07:00`, score })),
});
const TRENDS: AspectTrend[] = [
  trend("pace", "Kecepatan bicara", [46, 50, 55, 62, 58]),
  trend("data", "Jawaban berbasis data", [40, 44, 43, 48, 50]),
  trend("coverage", "Cakupan materi", [52, 55, 58, 57, 60]),
];

const MODES = ["default", "kosong", "kuota habis", "loading", "error"] as const;
type Mode = (typeof MODES)[number];

export function ProfilPreview() {
  const [mode, setMode] = useState<Mode>("default");
  const [profile, setProfile] = useState(PROFILE);
  const [simulateDeleteError, setSimulateDeleteError] = useState(false);

  const dashboard: DashboardData =
    mode === "kosong"
      ? { ...DASHBOARD, quota: { ...DASHBOARD.quota, usedLast24h: 0 }, resumableSession: null, latestScore: null, recentSessions: [], hasAnySession: false }
      : mode === "kuota habis"
        ? { ...DASHBOARD, quota: { ...DASHBOARD.quota, usedLast24h: 3 } }
        : DASHBOARD;

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Profil:</span>
        <div className="flex flex-wrap items-center gap-2">
          {MODES.map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => setMode(next)}
              className={`rounded-lg border px-3 py-1 font-medium ${
                mode === next ? "border-navy bg-navy text-white" : "border-warm-border text-ink"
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
      {/* Lebar & gutter sama dengan .container di landing page */}
      <main className="mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] py-8 sm:py-10">
        <ProfileView
          profile={mode === "error" ? null : profile}
          dashboard={dashboard}
          aspectTrends={TRENDS}
          loading={mode === "loading"}
          error={mode === "error" ? "Gagal memuat data akun. Periksa koneksimu lalu coba lagi." : null}
          onRetry={() => setMode("default")}
          onUpdateProfile={async (input) => {
            setProfile((p) => ({ ...p, ...input }));
            return { ok: true };
          }}
          onDeleteAccount={async () =>
            simulateDeleteError ? { ok: false, error: "Gagal menghapus akun. Coba lagi nanti." } : { ok: true }
          }
        />
      </main>
    </div>
  );
}
