"use client";

import { useState } from "react";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { SessionHistoryView } from "@/components/history/session-history-view";
import type { HistorySessionItem } from "@/components/history/types";

const MOCK_HISTORY_ITEMS: HistorySessionItem[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    status: "completed",
    eventTypeId: "lomba",
    eventTypeLabel: "Lomba",
    roleLabel: "Juri lomba",
    themeLabel: "Teknik",
    createdAt: "2026-11-24T08:00:00Z",
    totalScore: 72,
    stageLabel: "selesai",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    status: "completed",
    eventTypeId: "sidang",
    eventTypeLabel: "Sidang skripsi / TA",
    roleLabel: "Dosen penguji",
    themeLabel: "Pendidikan",
    createdAt: "2026-11-21T08:00:00Z",
    totalScore: 66,
    stageLabel: "selesai",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    status: "qa_in_progress",
    eventTypeId: "proyek",
    eventTypeLabel: "Presentasi proyek",
    roleLabel: "Profesional",
    themeLabel: "Ekonomi",
    createdAt: "2026-11-20T08:00:00Z",
    totalScore: null,
    stageLabel: "tanya jawab",
    qaAnsweredCount: 2,
    qaTargetCount: 4,
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    status: "failed",
    eventTypeId: "kelas",
    eventTypeLabel: "Presentasi kelas",
    roleLabel: "Teman sebaya",
    themeLabel: "Sosial",
    createdAt: "2026-11-18T08:00:00Z",
    totalScore: null,
    stageLabel: "gagal",
  },
];

export function RiwayatPreview() {
  const [mode, setMode] = useState<"default" | "kosong" | "loading" | "error">("default");
  const [items, setItems] = useState<HistorySessionItem[]>(MOCK_HISTORY_ITEMS);

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Riwayat:</span>
        <div className="flex flex-wrap gap-2">
          {(["default", "kosong", "loading", "error"] as const).map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => {
                setMode(next);
                if (next === "default") setItems(MOCK_HISTORY_ITEMS);
              }}
              className={`rounded-lg border px-3 py-1 font-medium ${
                mode === next
                  ? "border-navy bg-navy text-white"
                  : "border-warm-border text-ink"
              }`}
            >
              {next}
            </button>
          ))}
        </div>
      </div>

      <AppNavbar activePath="/riwayat" />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <SessionHistoryView
          items={mode === "kosong" ? [] : items}
          hasMore={false}
          quotaRemaining={2}
          loading={mode === "loading"}
          error={mode === "error" ? "Gagal memuat riwayat sesi. Coba lagi." : null}
          onRetry={() => setMode("default")}
          onDeleteSession={async (sessionId) => {
            setItems((prev) => prev.filter((item) => item.id !== sessionId));
            return { ok: true };
          }}
        />
      </main>
    </div>
  );
}
