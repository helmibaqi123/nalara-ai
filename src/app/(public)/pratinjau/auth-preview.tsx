"use client";

import { useState } from "react";

import { AuthSplitLayout } from "@/components/auth-split-layout";
import { ConsentView } from "@/components/consent-view";
import { ProfileSetupView } from "@/components/profile-setup-view";
import { AppNavbar } from "@/components/dashboard/app-navbar";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import type { DashboardData } from "@/components/dashboard/types";
import { EmailLoginView } from "@/components/email-login-view";

const MOCK_DASHBOARD_DEFAULT: DashboardData = {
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

const MOCK_DASHBOARD_EMPTY: DashboardData = {
  displayName: "Rina",
  quota: { usedLast24h: 0, dailyLimit: 3, resetsAt: null },
  resumableSession: null,
  latestScore: null,
  improvementAspects: [],
  recentSessions: [],
  hasAnySession: false,
};

const MOCK_DASHBOARD_EXHAUSTED: DashboardData = {
  ...MOCK_DASHBOARD_DEFAULT,
  quota: {
    usedLast24h: 3,
    dailyLimit: 3,
    resetsAt: "2026-11-26T14:20:00+07:00",
  },
};

export function AuthPreview({ consentText }: { consentText: string }) {
  const [screen, setScreen] = useState<"masuk" | "persetujuan" | "kenalan" | "dashboard">("dashboard");
  const [dashboardState, setDashboardState] = useState<
    "default" | "kosong" | "kuota_habis" | "loading" | "error"
  >("default");

  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [ageChecked, setAgeChecked] = useState(false);
  const [dataChecked, setDataChecked] = useState(false);
  const [consentBusy, setConsentBusy] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);

  const activeDashboardData =
    dashboardState === "kosong"
      ? MOCK_DASHBOARD_EMPTY
      : dashboardState === "kuota_habis"
        ? MOCK_DASHBOARD_EXHAUSTED
        : MOCK_DASHBOARD_DEFAULT;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warm-border bg-white px-5 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">Pratinjau UI:</span>
          <button
            type="button"
            onClick={() => setScreen("masuk")}
            className={`min-h-9 rounded-full px-3.5 py-1 font-medium transition ${
              screen === "masuk" ? "bg-navy text-white" : "bg-cream text-ink hover:bg-warm-border/60"
            }`}
          >
            A1 · Masuk
          </button>
          <button
            type="button"
            onClick={() => setScreen("persetujuan")}
            className={`min-h-9 rounded-full px-3.5 py-1 font-medium transition ${
              screen === "persetujuan" ? "bg-navy text-white" : "bg-cream text-ink hover:bg-warm-border/60"
            }`}
          >
            A2 · Persetujuan
          </button>
          <button
            type="button"
            onClick={() => setScreen("kenalan")}
            className={`min-h-9 rounded-full px-3.5 py-1 font-medium transition ${
              screen === "kenalan" ? "bg-navy text-white" : "bg-cream text-ink hover:bg-warm-border/60"
            }`}
          >
            A3 · Kenalan dulu
          </button>
          <button
            type="button"
            onClick={() => setScreen("dashboard")}
            className={`min-h-9 rounded-full px-3.5 py-1 font-medium transition ${
              screen === "dashboard" ? "bg-navy text-white" : "bg-cream text-ink hover:bg-warm-border/60"
            }`}
          >
            C · Dashboard
          </button>
        </div>

        {screen === "masuk" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSentTo((v) => (v ? null : email.trim() || "rina@kampus.ac.id"))}
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle terkirim ({sentTo ? "ya" : "tidak"})
            </button>
            <button
              type="button"
              onClick={() => setLoginBusy((v) => !v)}
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle sibuk ({loginBusy ? "ya" : "tidak"})
            </button>
            <button
              type="button"
              onClick={() =>
                setLoginError((v) => (v ? null : "Gagal mengirim link masuk. Periksa emailmu lalu coba lagi."))
              }
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle error ({loginError ? "ada" : "tidak"})
            </button>
          </div>
        )}

        {screen === "persetujuan" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConsentBusy((v) => !v)}
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle sibuk ({consentBusy ? "ya" : "tidak"})
            </button>
            <button
              type="button"
              onClick={() =>
                setConsentError((v) => (v ? null : "Persetujuan gagal disimpan. Coba lagi."))
              }
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle error ({consentError ? "ada" : "tidak"})
            </button>
          </div>
        )}

        {screen === "dashboard" && (
          <div className="flex flex-wrap items-center gap-2">
            {(["default", "kosong", "kuota_habis", "loading", "error"] as const).map((state) => (
              <button
                key={state}
                type="button"
                onClick={() => setDashboardState(state)}
                className={`rounded-lg border px-3 py-1 text-xs font-medium ${
                  dashboardState === state
                    ? "border-navy bg-navy text-white"
                    : "border-warm-border text-ink"
                }`}
              >
                {state}
              </button>
            ))}
          </div>
        )}
      </div>

      {screen === "dashboard" ? (
        <div className="min-h-dvh bg-cream text-ink">
          <AppNavbar activePath="/dashboard" />
          <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
            <DashboardView
              data={dashboardState === "error" ? null : activeDashboardData}
              loading={dashboardState === "loading"}
              error={dashboardState === "error" ? "Gagal terhubung ke server. Periksa koneksimu lalu coba lagi." : null}
              onRetry={() => setDashboardState("default")}
            />
          </main>
        </div>
      ) : (
        <AuthSplitLayout>
          {screen === "masuk" ? (
            <EmailLoginView
              email={email}
              sentTo={sentTo}
              busy={loginBusy}
              error={loginError}
              onEmailChange={(v) => {
                setEmail(v);
                if (loginError) setLoginError(null);
              }}
              onSubmit={() => {
                const trimmed = email.trim();
                if (!trimmed || !trimmed.includes("@")) {
                  setLoginError("Masukkan alamat email yang valid.");
                  return;
                }
                setLoginError(null);
                setSentTo(trimmed);
              }}
              onResend={() => setLoginError(null)}
              onReset={() => {
                setSentTo(null);
                setLoginError(null);
              }}
            />
          ) : screen === "kenalan" ? (
            <ProfileSetupView onSubmit={() => setScreen("dashboard")} />
          ) : (
            <ConsentView
              text={consentText}
              ageChecked={ageChecked}
              dataChecked={dataChecked}
              busy={consentBusy}
              error={consentError}
              onAgeChange={setAgeChecked}
              onDataChange={setDataChecked}
              onSubmit={() => setConsentBusy(true)}
            />
          )}
        </AuthSplitLayout>
      )}
    </div>
  );
}
