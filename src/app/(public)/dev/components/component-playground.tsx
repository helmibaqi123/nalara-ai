"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { AnalysisErrorState } from "@/components/analysis/analysis-error-state";
import {
  AnalysisStepIndicator,
  type AnalysisStepItem,
} from "@/components/analysis/analysis-step-indicator";
import { PresentationMetricsCard } from "@/components/analysis/presentation-metrics-card";
import { ConsentView } from "@/components/consent-view";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ImprovementCard } from "@/components/dashboard/improvement-card";
import { LatestScoreCard } from "@/components/dashboard/latest-score-card";
import { QuotaCard } from "@/components/dashboard/quota-card";
import { RecentSummaryCard } from "@/components/dashboard/recent-summary-card";
import { ResumeSessionBanner } from "@/components/dashboard/resume-session-banner";
import {
  DeckAnalysisLoading,
  type DeckAnalysisStage,
} from "@/components/deck/deck-analysis-loading";
import { DeckRelevanceBadge } from "@/components/deck/deck-relevance-badge";
import { DeckStructureCard } from "@/components/deck/deck-structure-card";
import { EmailLoginView } from "@/components/email-login-view";
import { DeleteSessionDialog } from "@/components/history/delete-session-dialog";
import { HistoryEmptyState } from "@/components/history/history-empty-state";
import { SessionActionMenu } from "@/components/history/session-action-menu";
import { SessionHistoryFilters } from "@/components/history/session-history-filters";
import { SessionStatusBadge } from "@/components/history/session-status-badge";
import type { HistoryFilter } from "@/components/history/types";
import {
  AudioLevelIndicator,
  type AudioLevelCategory,
} from "@/components/mic/audio-level-indicator";
import {
  MicrophoneErrorState,
  type MicErrorKind,
} from "@/components/mic/microphone-error-state";
import { FinishPresentationDialog } from "@/components/presentation/finish-presentation-dialog";
import { PresentationTimeProgress } from "@/components/presentation/presentation-time-progress";
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialog";
import { ExaminerOrb, type OrbMood } from "@/components/qa/examiner-orb";
import { ToastItem, useToast, type ToastAppearance, type ToastRecord } from "@/components/toast";
import type { Relevance, SessionStatus, StructureItem } from "@/components/types";
import { UploadView } from "@/components/upload-view";

const SECTIONS = [
  { id: "fondasi", label: "Fondasi Desain" },
  { id: "umpan-balik", label: "Umpan Balik & Notifikasi" },
  { id: "dialog", label: "Dialog & Overlay" },
  { id: "formulir", label: "Formulir & Status Input" },
  { id: "ui-umum", label: "UI Umum & Visualisasi Data" },
  { id: "belum-tersedia", label: "Komponen Belum Tersedia" },
] as const;

const COLOR_TOKENS = [
  { name: "Navy", token: "--color-navy", hex: "#3B5183", swatchClass: "bg-navy" },
  { name: "Navy Deep", token: "--color-navy-deep", hex: "#192640", swatchClass: "bg-navy-deep" },
  { name: "Cream", token: "--color-cream", hex: "#FBF8F1", swatchClass: "bg-cream border border-warm-border" },
  { name: "Butter", token: "--color-butter", hex: "#F5E283", swatchClass: "bg-butter" },
  { name: "Rust", token: "--color-rust", hex: "#833514", swatchClass: "bg-rust" },
  { name: "Ink", token: "--color-ink", hex: "#202534", swatchClass: "bg-ink" },
  { name: "Muted", token: "--color-muted", hex: "#626B80", swatchClass: "bg-muted" },
  { name: "Warm Border", token: "--color-border", hex: "#E3DDD0", swatchClass: "bg-warm-border" },
  { name: "Success", token: "--color-success", hex: "#246A3B", swatchClass: "bg-success" },
  { name: "Warning", token: "--color-warning", hex: "#B45309", swatchClass: "bg-warning" },
  { name: "Danger", token: "--color-danger", hex: "#B42318", swatchClass: "bg-danger" },
] as const;

const MOCK_STRUCTURE_ITEMS: StructureItem[] = [
  { id: "section:masalah di awal", label: "Masalah di awal", pass: true, slide_no: null, note: "Latar belakang dan masalah dijelaskan sejak awal." },
  { id: "section:metode sebelum hasil", label: "Metode sebelum hasil", pass: true, slide_no: null, note: "Urutan metode mendahului hasil." },
  { id: "section:ada data/bukti", label: "Ada data/bukti", pass: false, slide_no: 6, note: "Tabel akurasi perlu keterangan pembanding." },
];

const MISSING_COMPONENTS = [
  {
    category: "Dialog & Overlay",
    items: [
      "Information modal reusable (saat ini hanya ada di landing AvailabilityButton)",
      "Tooltip (belum ada di src/components/)",
    ],
  },
  {
    category: "Formulir & Umpan Balik",
    items: [
      "Reusable TextField, TextareaField, SelectField, CheckboxField, RadioGroup, dan FileUploadDropzone (saat ini masih ditulis inline di PracticeFlow, EmailLoginView, dan ConsentView)",
      "Reusable AlertBanner (saat ini pesan alert masih ditulis inline per view)",
      "Standalone Button primitive (saat ini kelas tombol pill ditulis berulang di komponen)",
    ],
  },
  {
    category: "Visualisasi Data",
    items: [
      "Bar rentang (tempo bicara), Bar bobot, Grafik garis progres sesi, dan Penanda timeline kutipan (tercantum di Design System.png, belum dibuat komponen terpisah di src/components/)",
    ],
  },
] as const;

function SectionShell({
  id,
  title,
  subtitle,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-8 flex flex-col gap-6 border-t border-warm-border pt-10 first:border-t-0 first:pt-0"
    >
      <header className="flex flex-col gap-1">
        <h2 id={`${id}-heading`} className="font-display text-2xl font-extrabold tracking-tight text-ink">
          {title}
        </h2>
        <p className="text-sm text-muted">{subtitle}</p>
      </header>
      {children}
    </section>
  );
}

function DemoPanel({
  title,
  note,
  controls,
  children,
}: {
  title: string;
  note?: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-[1.5rem] border border-warm-border bg-white p-5 shadow-[0_6px_22px_rgba(32,37,52,0.03)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warm-border/70 pb-3.5">
        <div>
          <h3 className="font-display text-base font-extrabold text-ink">{title}</h3>
          {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
        </div>
        {controls && <div className="flex flex-wrap items-center gap-2">{controls}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function ControlPill({
  active = false,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-9 cursor-pointer items-center rounded-full px-3.5 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
        active
          ? "bg-navy text-white"
          : "border border-warm-border bg-cream text-ink hover:border-navy/40"
      }`}
    >
      {children}
    </button>
  );
}

export function ComponentPlayground() {
  const toast = useToast();
  const asyncTimerRef = useRef<number | null>(null);

  // State untuk section Umpan Balik & Loading
  const [toastAppearance, setToastAppearance] = useState<ToastAppearance>("auto");
  const [stepPreset, setStepPreset] = useState<"processing" | "done" | "failed">("processing");
  const [deckLoadingError, setDeckLoadingError] = useState(false);
  const [showDashboardSkeleton, setShowDashboardSkeleton] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(
    "Gagal mengunggah rekaman. Periksa koneksi lalu coba lagi.",
  );
  const [quotaExhausted, setQuotaExhausted] = useState(false);
  const [micErrorKind, setMicErrorKind] = useState<MicErrorKind>("permission_denied");
  const [elapsedMinutes, setElapsedMinutes] = useState(5);

  // State untuk Dialog & Overlay
  const [finishOpen, setFinishOpen] = useState(false);
  const [deleteSessionOpen, setDeleteSessionOpen] = useState(false);
  const [deleteSessionBusy, setDeleteSessionBusy] = useState(false);
  const [deleteSessionError, setDeleteSessionError] = useState<string | null>(null);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);
  const [lastMenuAction, setLastMenuAction] = useState<string>("Belum ada aksi dipilih.");

  // State untuk Formulir (menggunakan EmailLoginView & ConsentView asli)
  const [emailInput, setEmailInput] = useState("mahasiswa@kampus.ac.id");
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [consentAge, setConsentAge] = useState(true);
  const [consentData, setConsentData] = useState(false);
  const [consentBusy, setConsentBusy] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);

  // State untuk UI Umum & Visualisasi
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [audioCategory, setAudioCategory] = useState<AudioLevelCategory>("ok");
  const [orbMood, setOrbMood] = useState<OrbMood>("speaking");
  const [metricsLoading, setMetricsLoading] = useState(false);

  const analysisSteps: AnalysisStepItem[] =
    stepPreset === "done"
      ? [
          { id: "stt", label: "Mengubah suara menjadi teks", status: "completed" },
          { id: "metrics", label: "Menghitung metrik presentasi", status: "completed" },
          { id: "review", label: "Menyusun laporan evaluasi", status: "completed" },
        ]
      : stepPreset === "failed"
        ? [
            { id: "stt", label: "Mengubah suara menjadi teks", status: "completed" },
            { id: "metrics", label: "Menghitung metrik presentasi", status: "failed" },
            { id: "review", label: "Menyusun laporan evaluasi", status: "pending" },
          ]
        : [
            { id: "stt", label: "Mengubah suara menjadi teks", status: "completed" },
            { id: "metrics", label: "Menghitung metrik presentasi", status: "processing" },
            { id: "review", label: "Menyusun laporan evaluasi", status: "pending" },
          ];

  const deckStages: DeckAnalysisStage[] = [
    { id: "read", label: "Membaca 12 slide", status: "completed" },
    { id: "metrics", label: "Menghitung kepadatan teks dan ukuran huruf", status: "completed" },
    {
      id: "ai",
      label: "Mengecek kesesuaian tema dan struktur deck",
      status: deckLoadingError ? "failed" : "processing",
    },
  ];

  const previewLightToast: ToastRecord = {
    id: "preview-light",
    title: "Data diri tersimpan.",
    description: "Teks dan garis di belakang kartu tetap terdifusi halus agar judul mudah dibaca.",
    variant: "success",
    duration: null,
    dismissible: true,
    actions: [{ label: "Lihat detail", onClick: () => {} }],
    dedupeKey: "preview-light",
    appearance: "light",
    closing: false,
    createdAt: 0,
    timerResetKey: 0,
  };

  const previewNavyToast: ToastRecord = {
    id: "preview-navy",
    title: "Koneksi terputus. Mencoba lagi...",
    description: "Mode navy menjaga keterbacaan di atas latar gelap seperti hero dan mode presentasi.",
    variant: "error",
    duration: null,
    dismissible: true,
    actions: [{ label: "Coba lagi", onClick: () => {} }],
    dedupeKey: "preview-navy",
    appearance: "navy",
    closing: false,
    createdAt: 0,
    timerResetKey: 0,
  };

  function triggerAsyncToastDemo() {
    if (asyncTimerRef.current !== null) {
      window.clearTimeout(asyncTimerRef.current);
    }
    const id = toast.info("Menyimpan perubahan...", {
      id: "playground-async-demo",
      duration: null,
      dismissible: false,
      appearance: toastAppearance,
      description: "Simulasi proses asinkron lokal selama 2 detik.",
    });
    asyncTimerRef.current = window.setTimeout(() => {
      toast.update(id, {
        variant: "success",
        title: "Data diri tersimpan.",
        description: "Pembaruan selesai dan toast otomatis kembali ke hitung mundur.",
        dismissible: true,
        appearance: toastAppearance,
        duration: 6500,
      });
    }, 2000);
  }

  function handleSimulatedUploadRetry() {
    setUploadBusy(true);
    setUploadError(null);
    window.setTimeout(() => {
      setUploadBusy(false);
      toast.success("Simulasi unggahan berhasil.", {
        description: "Tidak ada berkas asli yang dikirim ke server.",
      });
    }, 1200);
  }

  function handleMockEmailSubmit() {
    const trimmed = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Masukkan alamat email yang valid.");
      return;
    }
    setEmailBusy(true);
    setEmailError(null);
    window.setTimeout(() => {
      setEmailBusy(false);
      setEmailSentTo(trimmed);
      toast.success("Simulasi link masuk dikirim.");
    }, 700);
  }

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <header className="border-b border-warm-border bg-white/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex rounded-full bg-butter px-3 py-1 text-xs font-bold text-ink">
              DEV ONLY
            </span>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                nalara<span className="text-rust">.</span> Component Playground
              </h1>
              <p className="text-xs text-muted">
                Pratinjau komponen asli aplikasi dengan data tiruan lokal (nonaktif di produksi).
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-full border border-warm-border bg-white px-4 py-1.5 text-xs font-semibold text-navy transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            ← Kembali ke beranda
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
        {/* Navigasi kategori */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <nav
            aria-label="Kategori komponen"
            className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-warm-border bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-navy/40 hover:bg-navy-tint/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy lg:rounded-xl lg:border-transparent lg:bg-transparent lg:px-3"
              >
                {section.label}
              </a>
            ))}
          </nav>
        </aside>

        <main className="flex min-w-0 flex-col gap-12">
          {/* 1. Fondasi Desain */}
          <SectionShell
            id="fondasi"
            title="Fondasi Desain"
            subtitle="Token warna, hierarki tipografi resmi, radius sudut, dan elevasi dari globals.css."
          >
            <DemoPanel title="Token Warna">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {COLOR_TOKENS.map((item) => (
                  <div
                    key={item.token}
                    className="flex items-center gap-3 rounded-xl border border-warm-border/70 bg-cream/60 p-2.5"
                  >
                    <span aria-hidden="true" className={`size-9 shrink-0 rounded-lg ${item.swatchClass}`} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">{item.name}</p>
                      <p className="truncate text-[11px] text-muted">{item.hex}</p>
                    </div>
                  </div>
                ))}
              </div>
            </DemoPanel>

            <DemoPanel title="Hierarki Tipografi & Radius">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-muted">Display · Bricolage Grotesque 800</span>
                    <p className="font-display text-3xl font-extrabold tracking-tight text-ink">
                      Selangkah lebih <span className="font-serif font-medium italic text-rust">siap.</span>
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-muted">Body · Plus Jakarta Sans 400–700</span>
                    <p className="text-sm leading-relaxed text-muted">
                      Teks antarmuka memakai Plus Jakarta Sans untuk keterbacaan laporan dan kontrol sesi.
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-muted">Editorial Accent · Fraunces Italic</span>
                    <p className="font-serif text-lg italic text-navy">
                      “Mengapa Saudara memilih metode ini?”
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 self-center">
                  <div className="flex flex-col items-center gap-2 rounded-[1.5rem] border border-warm-border bg-cream p-4 text-center">
                    <span className="text-xs font-bold text-navy">Card</span>
                    <span className="text-[11px] text-muted">1.5rem</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 rounded-[2rem] border border-warm-border bg-cream p-4 text-center">
                    <span className="text-xs font-bold text-navy">Panel</span>
                    <span className="text-[11px] text-muted">2rem</span>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-1 rounded-full border border-warm-border bg-cream p-4 text-center">
                    <span className="text-xs font-bold text-navy">Pill</span>
                    <span className="text-[11px] text-muted">999px</span>
                  </div>
                </div>
              </div>
            </DemoPanel>
          </SectionShell>

          {/* 2. Umpan Balik & Notifikasi */}
          <SectionShell
            id="umpan-balik"
            title="Umpan Balik & Notifikasi"
            subtitle="Toast global expandable dengan countdown sinkron, banner, indikator progres, skeleton, dan status error."
          >
            <DemoPanel
              title="Global Toast Notifications (useToast)"
              note="Klik tombol untuk memicu toast di pojok kanan atas. Pilih mode tampilan (Auto / Light / Navy) dan uji keterbacaan di atas latar padat di bawah."
              controls={
                <>
                  {(["auto", "light", "navy"] as const).map((mode) => (
                    <ControlPill
                      key={mode}
                      active={toastAppearance === mode}
                      onClick={() => setToastAppearance(mode)}
                    >
                      Mode: {mode}
                    </ControlPill>
                  ))}
                  <ControlPill onClick={() => toast.clear()}>Bersihkan semua</ControlPill>
                </>
              }
            >
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap gap-2.5">
                  <ControlPill
                    onClick={() =>
                      toast.success("Data diri tersimpan.", { appearance: toastAppearance })
                    }
                  >
                    Success (singkat)
                  </ControlPill>
                  <ControlPill
                    onClick={() =>
                      toast.info("Sesi dihapus.", { appearance: toastAppearance })
                    }
                  >
                    Info (singkat)
                  </ControlPill>
                  <ControlPill
                    onClick={() =>
                      toast.warning("Koneksi kurang stabil.", {
                        appearance: toastAppearance,
                        description:
                          "Perubahan terakhirmu belum tersinkron. Pastikan internet tetap terhubung.",
                        actions: [
                          {
                            label: "Coba sambungkan",
                            onClick: () =>
                              toast.success("Koneksi kembali stabil.", {
                                appearance: toastAppearance,
                              }),
                          },
                        ],
                      })
                    }
                  >
                    Warning (persisten + detail)
                  </ControlPill>
                  <ControlPill
                    onClick={() =>
                      toast.error("Koneksi terputus. Mencoba lagi...", {
                        appearance: toastAppearance,
                        description:
                          "Rekamanmu tetap aman tersimpan di browser dan tidak hilang.",
                        actions: [
                          {
                            label: "Ulangi sekarang",
                            onClick: () =>
                              toast.info("Mengulang sinkronisasi lokal...", {
                                appearance: toastAppearance,
                              }),
                          },
                        ],
                      })
                    }
                  >
                    Error (persisten + aksi)
                  </ControlPill>
                  <ControlPill onClick={triggerAsyncToastDemo}>
                    Update proses asinkron (2s)
                  </ControlPill>
                  <ControlPill
                    onClick={() => {
                      toast.info("Memeriksa deck PDF...", { appearance: toastAppearance });
                      toast.success("Kepadatan slide sesuai.", {
                        appearance: toastAppearance,
                        description: "11 dari 12 slide berada di bawah batas kata.",
                      });
                      toast.warning("Suara mikrofon agak pelan.", {
                        appearance: toastAppearance,
                        description: "Dekatkan mikrofon agar transkripsi lebih jelas.",
                      });
                    }}
                  >
                    Tampilkan 3 toast sekaligus
                  </ControlPill>
                </div>

                {/* Verifikasi keterbacaan permukaan frosted di atas latar padat light & navy */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="relative flex min-h-36 items-center justify-center overflow-hidden rounded-2xl border border-warm-border bg-cream p-4">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 grid grid-cols-2 gap-2 p-3 text-[11px] font-semibold text-ink/70"
                    >
                      <div className="rounded-xl border border-warm-border bg-white p-2">
                        Skor keseluruhan 78 · Sidang Skripsi Teknik
                      </div>
                      <div className="rounded-xl border border-warm-border bg-butter/80 p-2">
                        Kuota 2/3 sesi · Terakhir 26 Nov
                      </div>
                      <div className="rounded-xl border border-warm-border bg-white p-2">
                        Ketepatan jawaban 82 · Kejelasan 76
                      </div>
                      <div className="rounded-xl border border-warm-border bg-navy-tint p-2">
                        Slide 4 · Metode penelitian dan uji-t
                      </div>
                    </div>
                    <ul className="relative z-10 w-full max-w-sm">
                      <ToastItem
                        toast={previewLightToast}
                        surfaceTheme="light"
                        onDismiss={() => {}}
                      />
                    </ul>
                  </div>

                  <div className="relative flex min-h-36 items-center justify-center overflow-hidden rounded-2xl bg-navy p-4">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 grid grid-cols-2 gap-2 p-3 text-[11px] font-semibold text-cream/75"
                    >
                      <div className="rounded-xl border border-white/20 bg-navy-deep/80 p-2">
                        Latihan sidang sebelum yang beneran.
                      </div>
                      <div className="rounded-xl border border-butter/35 bg-butter/20 p-2 text-butter">
                        Slide 4 dari 12 · Waktu 04:12
                      </div>
                      <div className="rounded-xl border border-white/20 bg-white/10 p-2">
                        Dosen penguji AI · Pertanyaan 2/4
                      </div>
                      <div className="rounded-xl border border-white/20 bg-navy-deep/70 p-2">
                        Gelombang suara &amp; indikator mikrofon
                      </div>
                    </div>
                    <ul className="relative z-10 w-full max-w-sm">
                      <ToastItem
                        toast={previewNavyToast}
                        surfaceTheme="navy"
                        onDismiss={() => {}}
                      />
                    </ul>
                  </div>
                </div>
              </div>
            </DemoPanel>

            <DemoPanel title="Banner Sesi Belum Selesai (ResumeSessionBanner)">
              <ResumeSessionBanner
                session={{
                  id: "mock-session-1",
                  status: "qa_in_progress",
                  createdAt: "2026-11-26T08:00:00Z",
                  stageLabel: "tanya jawab",
                  qaAnsweredCount: 2,
                  qaTargetCount: 4,
                }}
              />
            </DemoPanel>

            <div className="grid gap-5 lg:grid-cols-2">
              <DemoPanel
                title="Indikator Tahap Analisis (AnalysisStepIndicator)"
                controls={
                  <>
                    <ControlPill active={stepPreset === "processing"} onClick={() => setStepPreset("processing")}>
                      Proses
                    </ControlPill>
                    <ControlPill active={stepPreset === "done"} onClick={() => setStepPreset("done")}>
                      Selesai
                    </ControlPill>
                    <ControlPill active={stepPreset === "failed"} onClick={() => setStepPreset("failed")}>
                      Gagal
                    </ControlPill>
                  </>
                }
              >
                <AnalysisStepIndicator steps={analysisSteps} />
              </DemoPanel>

              <DemoPanel
                title="Deck Analysis Loading (DeckAnalysisLoading)"
                controls={
                  <ControlPill active={deckLoadingError} onClick={() => setDeckLoadingError((v) => !v)}>
                    {deckLoadingError ? "Mode gagal" : "Mode memuat"}
                  </ControlPill>
                }
              >
                <DeckAnalysisLoading
                  slideCount={12}
                  stages={deckStages}
                  error={deckLoadingError ? "Gagal menghubungi layanan analisis deck. Coba lagi." : null}
                  onRetry={() => setDeckLoadingError(false)}
                  onBack={() => setDeckLoadingError(false)}
                />
              </DemoPanel>
            </div>

            <DemoPanel
              title="Progres Waktu Presentasi & Indikator Audio"
              controls={
                <>
                  <ControlPill active={elapsedMinutes === 5} onClick={() => setElapsedMinutes(5)}>
                    Normal (5/10 mnt)
                  </ControlPill>
                  <ControlPill active={elapsedMinutes === 9.5} onClick={() => setElapsedMinutes(9.5)}>
                    Sisa &lt; 1 menit
                  </ControlPill>
                  <ControlPill active={elapsedMinutes === 11} onClick={() => setElapsedMinutes(11)}>
                    Lewat waktu
                  </ControlPill>
                </>
              }
            >
              <div className="flex flex-col gap-5">
                <div className="overflow-hidden rounded-xl bg-navy-deep p-4 text-white">
                  <div className="mb-2 flex justify-between text-xs text-cream/80">
                    <span>PresentationTimeProgress</span>
                    <span>{elapsedMinutes} / 10 menit</span>
                  </div>
                  <PresentationTimeProgress elapsedMs={elapsedMinutes * 60_000} targetMs={10 * 60_000} />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(["none", "low", "ok", "high"] as const).map((level) => (
                        <ControlPill
                          key={level}
                          active={audioCategory === level}
                          onClick={() => setAudioCategory(level)}
                        >
                          {level}
                        </ControlPill>
                      ))}
                    </div>
                    <AudioLevelIndicator category={audioCategory} />
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(["ready", "speaking", "listening", "thinking", "done"] as const).map((mood) => (
                        <ControlPill
                          key={mood}
                          active={orbMood === mood}
                          onClick={() => setOrbMood(mood)}
                        >
                          {mood}
                        </ControlPill>
                      ))}
                    </div>
                    <div className="flex min-h-20 items-center justify-center rounded-2xl border border-warm-border bg-cream/60 p-4">
                      <ExaminerOrb mood={orbMood} micLevel={0.62} size="sm" />
                    </div>
                  </div>
                </div>
              </div>
            </DemoPanel>

            <DemoPanel
              title="Skeleton, Empty State & Error State"
              controls={
                <ControlPill
                  active={showDashboardSkeleton}
                  onClick={() => setShowDashboardSkeleton((v) => !v)}
                >
                  {showDashboardSkeleton ? "Tampilkan empty/error" : "Tampilkan DashboardSkeleton"}
                </ControlPill>
              }
            >
              {showDashboardSkeleton ? (
                <DashboardSkeleton />
              ) : (
                <div className="grid gap-5">
                  <div className="grid gap-5 lg:grid-cols-2">
                    <div className="flex flex-col gap-3">
                      <div className="flex gap-2">
                        <ControlPill active={!quotaExhausted} onClick={() => setQuotaExhausted(false)}>
                          Kuota tersedia
                        </ControlPill>
                        <ControlPill active={quotaExhausted} onClick={() => setQuotaExhausted(true)}>
                          Kuota habis
                        </ControlPill>
                      </div>
                      <DashboardEmptyState quotaRemaining={quotaExhausted ? 0 : 2} />
                    </div>
                    <HistoryEmptyState mode="no_history" quotaRemaining={2} />
                  </div>

                  <div className="grid gap-5 lg:grid-cols-2">
                    <AnalysisErrorState
                      message="Layanan analisis sedang sibuk. Coba beberapa saat lagi."
                      recoveryHint="Rekamanmu aman di browser."
                      onRetry={() => toast.info("Simulasi coba lagi dipicu.")}
                    />
                    <div className="flex flex-col gap-3 rounded-[1.5rem] border border-warm-border bg-cream/40 p-5">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            "permission_denied",
                            "unsupported",
                            "device_missing",
                            "device_busy",
                            "device_disconnected",
                          ] as const
                        ).map((kind) => (
                          <ControlPill
                            key={kind}
                            active={micErrorKind === kind}
                            onClick={() => setMicErrorKind(kind)}
                          >
                            {kind}
                          </ControlPill>
                        ))}
                      </div>
                      <MicrophoneErrorState
                        kind={micErrorKind}
                        onRetry={() => toast.info("Simulasi uji mic ulang.")}
                        onReload={() => toast.info("Simulasi muat ulang halaman.")}
                      />
                    </div>
                  </div>
                </div>
              )}
            </DemoPanel>
          </SectionShell>

          {/* 3. Dialog & Overlay */}
          <SectionShell
            id="dialog"
            title="Dialog & Overlay"
            subtitle="Modal konfirmasi, modal aksi destruktif, dan menu aksi dropdown asli aplikasi."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <DemoPanel title="Modal Konfirmasi & Destruktif">
                <div className="flex flex-wrap gap-2.5">
                  <ControlPill onClick={() => setFinishOpen(true)}>
                    Buka Modal Akhiri Presentasi
                  </ControlPill>
                  <ControlPill
                    onClick={() => {
                      setDeleteSessionError(null);
                      setDeleteSessionOpen(true);
                    }}
                  >
                    Buka Modal Hapus Sesi
                  </ControlPill>
                  <ControlPill
                    onClick={() => {
                      setDeleteAccountError(null);
                      setDeleteAccountOpen(true);
                    }}
                  >
                    Buka Modal Hapus Akun (HAPUS)
                  </ControlPill>
                </div>

                <FinishPresentationDialog
                  open={finishOpen}
                  onContinuePresenting={() => setFinishOpen(false)}
                  onConfirmFinish={() => {
                    setFinishOpen(false);
                    toast.success("Simulasi akhiri presentasi dikonfirmasi.");
                  }}
                />

                <DeleteSessionDialog
                  open={deleteSessionOpen}
                  busy={deleteSessionBusy}
                  error={deleteSessionError}
                  onCancel={() => setDeleteSessionOpen(false)}
                  onConfirm={() => {
                    setDeleteSessionBusy(true);
                    window.setTimeout(() => {
                      setDeleteSessionBusy(false);
                      setDeleteSessionOpen(false);
                      toast.info("Sesi dihapus (simulasi lokal).");
                    }, 700);
                  }}
                />

                <DeleteAccountDialog
                  open={deleteAccountOpen}
                  busy={false}
                  error={deleteAccountError}
                  onCancel={() => setDeleteAccountOpen(false)}
                  onConfirm={() => {
                    setDeleteAccountOpen(false);
                    toast.info("Simulasi hapus akun dibatalkan dengan aman.");
                  }}
                />
              </DemoPanel>

              <DemoPanel title="Dropdown Menu (SessionActionMenu)">
                <div className="flex items-center justify-between rounded-2xl border border-warm-border bg-cream/60 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">Sidang skripsi / TA</p>
                    <p className="text-xs text-muted">{lastMenuAction}</p>
                  </div>
                  <SessionActionMenu
                    sessionLabel="Sidang skripsi / TA"
                    onDelete={() => setLastMenuAction("Aksi 'Hapus sesi' dipilih dari menu.")}
                  />
                </div>
              </DemoPanel>
            </div>
          </SectionShell>

          {/* 4. Formulir & Status Input */}
          <SectionShell
            id="formulir"
            title="Formulir & Status Input"
            subtitle="Menggunakan EmailLoginView, ConsentView, dan UploadView asli dengan simulasi validasi serta status error/loading."
          >
            <div className="grid gap-5 lg:grid-cols-2">
              <DemoPanel
                title="Form Masuk Email (EmailLoginView)"
                controls={
                  <ControlPill
                    active={Boolean(emailError)}
                    onClick={() =>
                      setEmailError((prev) => (prev ? null : "Simulasi pesan error validasi."))
                    }
                  >
                    Toggle Error
                  </ControlPill>
                }
              >
                <EmailLoginView
                  email={emailInput}
                  sentTo={emailSentTo}
                  busy={emailBusy}
                  error={emailError}
                  onEmailChange={(value) => {
                    setEmailInput(value);
                    if (emailError) setEmailError(null);
                  }}
                  onSubmit={handleMockEmailSubmit}
                  onResend={handleMockEmailSubmit}
                  onReset={() => {
                    setEmailSentTo(null);
                    setEmailError(null);
                  }}
                />
              </DemoPanel>

              <DemoPanel
                title="Form Persetujuan (ConsentView)"
                controls={
                  <ControlPill
                    active={Boolean(consentError)}
                    onClick={() =>
                      setConsentError((prev) =>
                        prev ? null : "Simulasi gagal menyimpan persetujuan.",
                      )
                    }
                  >
                    Toggle Error
                  </ControlPill>
                }
              >
                <ConsentView
                  text="Rekaman suaramu ditranskripsi oleh Groq; teks slide dan transkripmu dinilai oleh Google Gemini. Jangan unggah atau ucapkan materi rahasia maupun data pribadi."
                  ageChecked={consentAge}
                  dataChecked={consentData}
                  busy={consentBusy}
                  error={consentError}
                  onAgeChange={setConsentAge}
                  onDataChange={setConsentData}
                  onSubmit={() => {
                    setConsentBusy(true);
                    window.setTimeout(() => {
                      setConsentBusy(false);
                      toast.success("Simulasi persetujuan tersimpan.");
                    }, 700);
                  }}
                />
              </DemoPanel>
            </div>

            <DemoPanel
              title="Simulasi Status Unggah (UploadView)"
              controls={
                <ControlPill
                  active={Boolean(uploadError)}
                  onClick={() =>
                    setUploadError((prev) =>
                      prev ? null : "Gagal mengunggah rekaman. Periksa koneksi lalu coba lagi.",
                    )
                  }
                >
                  Toggle Error
                </ControlPill>
              }
            >
              <UploadView busy={uploadBusy} error={uploadError} onRetry={handleSimulatedUploadRetry} />
            </DemoPanel>
          </SectionShell>

          {/* 5. UI Umum & Visualisasi Data */}
          <SectionShell
            id="ui-umum"
            title="UI Umum & Visualisasi Data"
            subtitle="Filter pill, badge status, kartu skor, kuota, aspek perbaikan, metrik presentasi, dan alur deck."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <DemoPanel title="Filter Pill (SessionHistoryFilters)">
                <SessionHistoryFilters value={historyFilter} onChange={setHistoryFilter} />
              </DemoPanel>

              <DemoPanel title="Badge Status (DeckRelevanceBadge & SessionStatusBadge)">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(["sesuai", "sebagian", "tidak", null] as (Relevance | null)[]).map((rel, i) => (
                      <DeckRelevanceBadge key={i} relevance={rel} />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(["completed", "qa_in_progress", "failed", "abandoned"] as SessionStatus[]).map(
                      (status) => (
                        <SessionStatusBadge key={status} status={status} />
                      ),
                    )}
                  </div>
                </div>
              </DemoPanel>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
              <LatestScoreCard
                data={{
                  sessionId: "mock-session-1",
                  score: 78,
                  deltaFromPrevious: 6,
                  eventTypeLabel: "Sidang skripsi / TA",
                  roleLabel: "Dosen penguji",
                  themeLabel: "Teknik",
                  createdAt: "2026-11-26T08:00:00Z",
                }}
              />
              <QuotaCard
                quota={{
                  usedLast24h: quotaExhausted ? 3 : 1,
                  dailyLimit: 3,
                  resetsAt: "2026-11-27T18:00:00Z",
                }}
              />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <ImprovementCard
                aspects={[
                  { aspectId: "ketepatan_jawaban", label: "Ketepatan jawaban", score: 82, isEstimate: false },
                  { aspectId: "penguasaan_konsep", label: "Penguasaan konsep", score: 74, isEstimate: false },
                  { aspectId: "kata_penambal", label: "Minim kata penambal", score: 68, isEstimate: true },
                ]}
              />

              <DemoPanel
                title="Metrik Presentasi (PresentationMetricsCard)"
                controls={
                  <ControlPill active={metricsLoading} onClick={() => setMetricsLoading((v) => !v)}>
                    {metricsLoading ? "Skeleton aktif" : "Toggle skeleton"}
                  </ControlPill>
                }
              >
                <PresentationMetricsCard
                  durationMs={metricsLoading ? null : 428_000}
                  targetMs={420_000}
                  wpm={metricsLoading ? null : 142}
                  loading={metricsLoading}
                />
              </DemoPanel>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <RecentSummaryCard
                sessions={[
                  {
                    id: "s-1",
                    status: "completed",
                    eventTypeId: "sidang",
                    eventTypeLabel: "Sidang skripsi / TA",
                    roleLabel: "Dosen penguji",
                    themeLabel: "Teknik",
                    createdAt: "2026-11-26T08:00:00Z",
                    totalScore: 78,
                    contentVersion: "2026-11-v2",
                  },
                  {
                    id: "s-2",
                    status: "completed",
                    eventTypeId: "lomba",
                    eventTypeLabel: "Lomba / kompetisi",
                    roleLabel: "Juri lomba",
                    themeLabel: "Ekonomi",
                    createdAt: "2026-11-24T08:00:00Z",
                    totalScore: 72,
                    contentVersion: "2026-11-v2",
                  },
                ]}
              />
              <DeckStructureCard items={MOCK_STRUCTURE_ITEMS} />
            </div>
          </SectionShell>

          {/* 6. Komponen Belum Tersedia */}
          <SectionShell
            id="belum-tersedia"
            title="Komponen Belum Tersedia"
            subtitle="Daftar komponen dari Design System / spesifikasi yang belum dibuat sebagai primitive terpisah di src/components/."
          >
            <div className="grid gap-4 md:grid-cols-3">
              {MISSING_COMPONENTS.map((group) => (
                <div
                  key={group.category}
                  className="flex flex-col gap-2.5 rounded-[1.5rem] border border-dashed border-warm-border bg-white/80 p-5"
                >
                  <h3 className="font-display text-sm font-extrabold text-navy">{group.category}</h3>
                  <ul className="flex flex-col gap-2 text-xs leading-relaxed text-muted">
                    {group.items.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span aria-hidden="true" className="text-rust">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </SectionShell>
        </main>
      </div>
    </div>
  );
}
