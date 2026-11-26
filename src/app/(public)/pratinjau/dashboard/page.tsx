import { notFound } from "next/navigation";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import type { DashboardData } from "@/components/dashboard/types";

const PREVIEW_DATA: DashboardData = {
  displayName: "Rina",
  quota: { usedLast24h: 2, dailyLimit: 3, resetsAt: null },
  resumableSession: {
    id: "00000000-0000-4000-8000-000000000099",
    status: "qa_in_progress",
    stageLabel: "tanya jawab",
    createdAt: "2026-11-24T08:00:00Z",
    qaAnsweredCount: 2,
    qaTargetCount: 4,
  },
  latestScore: {
    sessionId: "00000000-0000-4000-8000-000000000001",
    score: 72,
    eventTypeLabel: "Lomba",
    roleLabel: "Juri lomba",
    themeLabel: "Teknik",
    createdAt: "2026-11-24T08:00:00Z",
    deltaFromPrevious: 6,
  },
  improvementAspects: [
    { aspectId: "ketepatan_jawaban", label: "Ketepatan jawaban", score: 50, isEstimate: false },
    { aspectId: "waktu_proporsi", label: "Waktu dan proporsi", score: 58, isEstimate: false },
    { aspectId: "terpaku_slide", label: "Terpaku pada slide", score: 62, isEstimate: false },
  ],
  recentSessions: [
    {
      id: "00000000-0000-4000-8000-000000000001",
      status: "completed",
      eventTypeId: "lomba",
      eventTypeLabel: "Lomba",
      roleLabel: "Juri lomba",
      themeLabel: "Teknik",
      createdAt: "2026-11-24T08:00:00Z",
      totalScore: 72,
      contentVersion: "2026-11-v2",
    },
    {
      id: "00000000-0000-4000-8000-000000000002",
      status: "completed",
      eventTypeId: "lomba",
      eventTypeLabel: "Sidang skripsi / TA",
      roleLabel: "Dosen penguji",
      themeLabel: "Pendidikan",
      createdAt: "2026-11-21T08:00:00Z",
      totalScore: 66,
      contentVersion: "2026-11-v2",
    },
    {
      id: "00000000-0000-4000-8000-000000000003",
      status: "failed",
      eventTypeId: "proyek",
      eventTypeLabel: "Presentasi proyek",
      roleLabel: "Profesional",
      themeLabel: "Ekonomi",
      createdAt: "2026-11-18T08:00:00Z",
      totalScore: null,
      contentVersion: "2026-11-v2",
    },
  ],
  hasAnySession: true,
};

export default function PratinjauDashboardPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppNavbar activePath="/dashboard" />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <DashboardView data={PREVIEW_DATA} />
      </main>
    </div>
  );
}
