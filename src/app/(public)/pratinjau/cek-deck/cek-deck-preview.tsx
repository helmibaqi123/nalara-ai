"use client";

import { useState } from "react";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { DeckAnalysisLoading, type DeckAnalysisStage } from "@/components/deck/deck-analysis-loading";
import type { DeckTermFinding } from "@/components/deck/deck-findings-card";
import { DeckReviewView } from "@/components/deck-review-view";
import type { SlideMetric, StructureItem } from "@/components/types";

const MOCK_SLIDES: SlideMetric[] = [
  { slide_no: 1, title: "Judul & latar belakang", word_count: 34, min_font_size_pt: 24, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 2, title: "Rumusan masalah", word_count: 52, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 3, title: "Tinjauan pustaka", word_count: 96, min_font_size_pt: 18, numbers: [], flags: { dense: true, small_font: false } },
  { slide_no: 4, title: "Metode penelitian", word_count: 41, min_font_size_pt: 22, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 5, title: "Hasil & pembahasan", word_count: 58, min_font_size_pt: 20, numbers: ["92%"], flags: { dense: false, small_font: false } },
  { slide_no: 6, title: "Tabel akurasi", word_count: 28, min_font_size_pt: 11, numbers: ["87%"], flags: { dense: false, small_font: true } },
];

const MOCK_STRUCTURE: StructureItem[] = [
  { id: "section:masalah di awal", pass: true, slide_no: null, note: "Latar belakang dan masalah dijelaskan sejak awal." },
  { id: "section:tujuan jelas", pass: true, slide_no: null, note: "Tujuan penelitian tercantum jelas." },
  { id: "section:metode sebelum hasil", pass: true, slide_no: null, note: "Urutan metode mendahului hasil." },
  { id: "section:ada data/bukti", pass: false, slide_no: 6, note: "Tabel akurasi perlu keterangan pembanding." },
  { id: "section:ada kesimpulan", pass: true, slide_no: null, note: "Ringkasan penutup tersedia." },
];

const MOCK_FINDINGS: DeckTermFinding[] = [
  { term: "end-to-end", slideNo: 4, advice: "Jelaskan singkat saat pertama disebut." },
  { term: "F1-score", slideNo: 6, advice: "Siapkan analogi sederhana buat juri non-teknis." },
];

const LOADING_STAGES: DeckAnalysisStage[] = [
  { id: "read", label: "Membaca 12 slide", status: "completed" },
  { id: "metrics", label: "Menghitung kepadatan teks dan ukuran huruf", status: "completed" },
  { id: "ai", label: "Mengecek kesesuaian tema dan struktur deck", status: "processing" },
];

const ERROR_STAGES: DeckAnalysisStage[] = [
  { id: "read", label: "Membaca 12 slide", status: "completed" },
  { id: "metrics", label: "Menghitung kepadatan teks dan ukuran huruf", status: "completed" },
  { id: "ai", label: "Mengecek kesesuaian tema dan struktur deck", status: "failed" },
];

export function CekDeckPreview() {
  const [mode, setMode] = useState<
    "loading" | "sesuai" | "sebagian" | "tidak" | "ai_null" | "error"
  >("sesuai");

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Cek Deck:</span>
        <div className="flex flex-wrap gap-2">
          {(["loading", "sesuai", "sebagian", "tidak", "ai_null", "error"] as const).map((next) => (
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
        </div>
      </div>

      <AppNavbar activePath="/latihan" />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {mode === "loading" || mode === "error" ? (
          <DeckAnalysisLoading
            slideCount={12}
            stages={mode === "error" ? ERROR_STAGES : LOADING_STAGES}
            error={
              mode === "error"
                ? "Gagal menghubungi layanan analisis deck. Coba lagi."
                : null
            }
            onRetry={() => setMode("loading")}
            onBack={() => setMode("sesuai")}
          />
        ) : (
          <DeckReviewView
            slides={MOCK_SLIDES}
            relevance={mode === "ai_null" ? null : mode}
            relevanceReason={
              mode === "ai_null"
                ? null
                : mode === "sesuai"
                  ? "Isi deck cocok dengan tema Teknik untuk Juri lomba. Struktur dan alurnya jelas, tinggal rapikan beberapa slide yang terlalu padat."
                  : mode === "sebagian"
                    ? "Topik utama sudah selaras, namun beberapa bagian metode dan bukti data masih perlu diperjelas."
                    : "Materi pada deck membahas topik pemasaran, sedangkan tema yang dipilih adalah Teknik."
            }
            structureItems={mode === "ai_null" ? [] : MOCK_STRUCTURE}
            findings={mode === "ai_null" ? [] : MOCK_FINDINGS}
            onReplaceDeck={() => setMode("loading")}
            onContinue={() => setMode("sesuai")}
          />
        )}
      </main>
    </div>
  );
}
