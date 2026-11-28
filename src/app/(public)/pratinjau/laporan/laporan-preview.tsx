"use client";

import { useState } from "react";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { FinishView } from "@/components/finish-view";
import { PracticeView } from "@/components/practice-view";
import { ReportView } from "@/components/report-view";
import { SessionHeaderView } from "@/components/session-header-view";
import { StatusView } from "@/components/status-view";
import type { Practice, Report } from "@/components/types";

const PREVIEW_DISCLAIMER =
  "Skor ini umpan balik latihan, bukan penilaian resmi. Yang dinilai penyampaian, jawaban, dan bentuk slide, " +
  "bukan mutu atau kebenaran karyamu. AI dan transkripsi bisa keliru, dan ambang penilaian belum dikalibrasi.";

const FULL_REPORT: Report = {
  session_id: "sess-2",
  total_score: 78.6,
  summary:
    "Pembukaanmu jelas dan jawaban tentang alasan pemilihan metode sudah tepat sasaran. Yang paling perlu ditingkatkan: sebutkan angka hasil pengujian lebih awal serta kurangi teks padat pada slide metode.",
  weights: {
    basis: "rubrik",
    source: "Pilmapres 2026, PIMNAS 2026, final SEVENT X",
    groups: { tanya_jawab: 0.4, penyampaian: 0.45, slide: 0.15 },
  },
  aspects: [
    {
      aspect_id: "ketepatan_jawaban",
      label: "Ketepatan jawaban",
      group: "tanya_jawab",
      score: 82,
      weight: 0.14,
      is_estimate: false,
      evidence: [
        { type: "quote", text: 'Pertanyaan 2: belum menyebut data atau contoh pendukung ("hasilnya jauh lebih cepat dari sistem lama")' },
      ],
    },
    {
      aspect_id: "penguasaan_materi",
      label: "Penguasaan materi",
      group: "tanya_jawab",
      score: 88,
      weight: 0.12,
      is_estimate: false,
      evidence: [{ type: "metric", text: "Pertanyaan 1: konsisten dengan materi pada deck." }],
    },
    {
      aspect_id: "cara_menjawab",
      label: "Cara menjawab",
      group: "tanya_jawab",
      score: 74,
      weight: 0.1,
      is_estimate: false,
      evidence: [{ type: "quote", text: 'Pertanyaan 2: berbelit atau berulang ("jadi intinya sebenarnya kami mulai dari...")' }],
    },
    {
      aspect_id: "kesigapan",
      label: "Kesigapan menjawab",
      group: "tanya_jawab",
      score: 80,
      weight: 0.04,
      is_estimate: false,
      evidence: [
        { type: "metric", text: "Pertanyaan 1: mulai bicara setelah 2.1 detik." },
        { type: "metric", text: "Pertanyaan 2: mulai bicara setelah 6.4 detik." },
        { type: "metric", text: "Pertanyaan 3: mulai bicara setelah 3.2 detik." },
      ],
    },
    {
      aspect_id: "struktur_alur",
      label: "Struktur dan alur",
      group: "penyampaian",
      score: 85,
      weight: 0.135,
      is_estimate: false,
      evidence: [
        { type: "quote", text: 'Pembukaan menyebut topik: "Hari ini saya memaparkan rancangan sistem deteksi dini."' },
        { type: "metric", text: "Perpindahan antarbagian: ada" },
        { type: "metric", text: "Kesimpulan atau penutup: belum terlihat." },
      ],
    },
    {
      aspect_id: "bahasa_sikap",
      label: "Bahasa dan sikap",
      group: "penyampaian",
      score: 82,
      weight: 0.09,
      is_estimate: false,
      evidence: [
        { type: "quote", text: 'Tidak baku: "nggak jauh beda kok". Saran: Gunakan bentuk baku seperti "tidak berbeda jauh".', at_ms: 92_000 },
      ],
    },
    {
      aspect_id: "waktu_proporsi",
      label: "Waktu dan proporsi",
      group: "penyampaian",
      score: 91,
      weight: 0.0675,
      is_estimate: false,
      evidence: [{ type: "metric", text: "Durasi 6:42 dari target 7:00." }],
    },
    {
      aspect_id: "cakupan_materi",
      label: "Cakupan materi dan angka",
      group: "penyampaian",
      score: 70,
      weight: 0.0675,
      is_estimate: false,
      evidence: [
        { type: "slide", slide_no: 5, at_ms: 175_000, text: "Di slide tertulis 45%, diucapkan 54%." },
        { type: "slide", slide_no: 8, text: "Belum dibahas: rincian biaya operasional per bulan." },
      ],
    },
    {
      aspect_id: "terpaku_slide",
      label: "Terpaku pada slide",
      group: "penyampaian",
      score: 76,
      weight: 0.045,
      is_estimate: false,
      evidence: [{ type: "slide", slide_no: 6, text: "92% ucapan sama dengan teks slide." }],
    },
    {
      aspect_id: "kata_penambal",
      label: "Kata penambal (perkiraan)",
      group: "penyampaian",
      score: 72,
      weight: 0.045,
      is_estimate: true,
      evidence: [{ type: "metric", text: "22 kata penambal (3.3 per menit). Perkiraan: transkripsi bisa melewatkannya." }],
    },
    {
      aspect_id: "keterbacaan_slide",
      label: "Keterbacaan dan keringkasan slide",
      group: "slide",
      score: 68,
      weight: 0.15,
      is_estimate: false,
      evidence: [
        { type: "slide", slide_no: 4, text: "78 kata, huruf terkecil 13 pt" },
        { type: "slide", slide_no: 9, text: "64 kata" },
      ],
    },
  ],
  info: { wpm: 132, duration_ms: 402_000 },
  advice: [
    {
      aspect_id: "ketepatan_jawaban",
      advice: "Mulai jawaban dengan angka hasil pengujian sebelum menjelaskan latar belakang teknisnya.",
      example_from_user: "Dari uji coba pada 32 pengguna, waktu pengerjaan turun 45% dengan tingkat akurasi 89%.",
    },
    {
      aspect_id: "keterbacaan_slide",
      advice: "Ringkas teks pada slide 4 dan 9 menjadi poin inti maksimal 40 kata dengan ukuran huruf minimal 18 pt.",
      example_from_user: null,
    },
    {
      aspect_id: "terpaku_slide",
      advice: "Saat masuk ke slide 6, jelaskan dengan contoh alur pengguna tanpa membaca seluruh kalimat di layar.",
      example_from_user: null,
    },
  ],
  transcript: {
    presentation:
      "Selamat pagi Bapak dan Ibu penguji. Hari ini saya memaparkan rancangan sistem deteksi dini untuk membantu proses evaluasi.\n\nPada slide metode, kami membandingkan dua skenario pengujian secara langsung. Hasilnya menunjukkan peningkatan akurasi dan efisiensi waktu pemrosesan dibandingkan metode baseline.",
  },
  qa_turns: [
    { seq: 1, question_text: "Mengapa Saudara memilih uji-t dibanding ANOVA untuk skenario ini?", answer_text: "Karena hanya ada dua kelompok perlakuan yang dibandingkan secara berpasangan pada sampel yang sama.", is_followup: false },
    { seq: 2, question_text: "Bagaimana dampak nyatanya bagi pengguna saat diuji di lapangan?", answer_text: "Jadi intinya sebenarnya kami mulai dari tahap uji coba terbatas dan hasilnya jauh lebih cepat dari sistem lama.", is_followup: false },
    { seq: 3, question_text: "Bisa sebutkan angka persis selisih waktunya?", answer_text: null, is_followup: true },
  ],
  disclaimer: PREVIEW_DISCLAIMER,
};

const MINIMAL_REPORT: Report = {
  ...FULL_REPORT,
  session_id: "sess-1",
  total_score: 64,
  summary: "Presentasi sudah selesai dijalankan, namun beberapa aspek suara belum dapat diukur.",
  aspects: FULL_REPORT.aspects.map((a) =>
    a.aspect_id === "kata_penambal" || a.aspect_id === "terpaku_slide"
      ? { ...a, score: null, weight: 0, evidence: [] }
      : a.aspect_id === "bahasa_sikap" || a.aspect_id === "cakupan_materi"
        ? { ...a, evidence: [] }
        : a,
  ),
  qa_turns: [],
  transcript: { presentation: "" },
};

const MOCK_GENERIC_REPORT: Report = {
  ...FULL_REPORT,
  summary: "Kamu sudah menyelesaikan latihan. Fokuskan latihan berikutnya pada prioritas di bawah.",
  advice: [
    { aspect_id: "struktur_alur", advice: "Latih bagian ini sekali lagi.", example_from_user: null },
    { aspect_id: "ketepatan_jawaban", advice: "Latih bagian ini sekali lagi.", example_from_user: null },
    { aspect_id: "kesigapan", advice: "Latih bagian ini sekali lagi.", example_from_user: null },
    { aspect_id: "keterbacaan_slide", advice: "Latih bagian ini sekali lagi.", example_from_user: null },
  ],
};

const PRACTICE: Practice = {
  id: "prac-preview",
  title: "Final SEVENT X — Tim Nalara",
  event_type_id: "lomba",
  role_id: "juri",
  theme_id: "teknik",
  target_duration_sec: 420,
  created_at: "2026-11-24T09:00:00Z",
  last_attempt_at: "2026-11-28T08:00:00Z",
  attempts: [
    { session_id: "sess-2", number: 2, status: "completed", total_score: 79, created_at: "2026-11-28T08:00:00Z", answered_count: 3, target_count: 3 },
    { session_id: "sess-1", number: 1, status: "completed", total_score: 64, created_at: "2026-11-24T09:00:00Z", answered_count: 3, target_count: 3 },
  ],
};

type Mode = "lengkap" | "mock_generik" | "minim" | "sesi_selesai" | "loading" | "error";

export function LaporanPreview() {
  const [mode, setMode] = useState<Mode>("lengkap");
  const [selected, setSelected] = useState("sess-2");
  const [name, setName] = useState(PRACTICE.title ?? "");
  const [draft, setDraft] = useState(name);
  const [editing, setEditing] = useState(false);
  const [naming, setNaming] = useState(false);

  const activeReport =
    mode === "minim" || selected === "sess-1"
      ? MINIMAL_REPORT
      : mode === "mock_generik"
        ? MOCK_GENERIC_REPORT
        : FULL_REPORT;

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Laporan Evaluasi:</span>
        <div className="flex flex-wrap gap-1.5">
          {(["lengkap", "mock_generik", "minim", "sesi_selesai", "loading", "error"] as const).map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => setMode(next)}
              className={`rounded-lg border px-2.5 py-1 font-medium ${
                mode === next ? "border-navy bg-navy text-white" : "border-warm-border text-ink"
              }`}
            >
              {next}
            </button>
          ))}
        </div>
      </div>

      <AppNavbar activePath="/riwayat" />
      <main className="mx-auto flex w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] flex-col gap-6 py-6 sm:py-8">
        {mode === "loading" && (
          <StatusView message="Menyiapkan laporan. Bisa memakan waktu sekitar setengah menit." tone="status" busy />
        )}
        {mode === "error" && (
          <StatusView message="Laporan gagal dimuat. Periksa koneksi lalu coba lagi." tone="alert" action={{ label: "Coba lagi", onAction: () => setMode("lengkap") }} />
        )}
        {mode === "sesi_selesai" && (
          <div className="flex flex-col gap-6">
            <SessionHeaderView name={name} settings="Lomba · Juri lomba · Teknik · 7 menit" date="28 Nov 2026" />
            <ReportView report={FULL_REPORT} />
            <FinishView
              naming={naming}
              name={name}
              saving={false}
              error={null}
              onNameChange={setName}
              onRepeat={() => {}}
              onFinish={() => setNaming(true)}
              onSave={() => setNaming(false)}
            />
          </div>
        )}
        {(mode === "lengkap" || mode === "mock_generik" || mode === "minim") && (
          <PracticeView
            practice={PRACTICE}
            name={name}
            settings="Lomba · Juri lomba · Teknik · 7 menit"
            selectedSessionId={selected}
            onSelectAttempt={setSelected}
            editing={editing}
            nameDraft={draft}
            saving={false}
            error={null}
            onEditName={() => {
              setDraft(name);
              setEditing(true);
            }}
            onNameDraftChange={setDraft}
            onSaveName={() => {
              setName(draft.trim() || name);
              setEditing(false);
            }}
            onCancelEdit={() => setEditing(false)}
            onRepeat={() => {}}
            onDelete={() => {}}
          >
            <ReportView report={activeReport} />
          </PracticeView>
        )}
      </main>
    </div>
  );
}
