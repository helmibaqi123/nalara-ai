"use client";

import { MOCK_REPORT_PAGE } from "@/app/(public)/pratinjau/laporan/mock-report";
import { AppNavbar } from "@/components/dashboard/app-navbar";
import { ReportPageView } from "@/components/report/report-view";

export function LaporanPreview() {
  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppNavbar activePath="/profil" />
      <main className="mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] py-8 sm:py-10">
        <ReportPageView data={MOCK_REPORT_PAGE} onDeleteSession={async () => ({ ok: true })} />
      </main>
    </div>
  );
}
