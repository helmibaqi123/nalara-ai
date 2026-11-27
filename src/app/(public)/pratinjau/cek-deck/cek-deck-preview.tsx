"use client";

import { useState } from "react";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { DeckAnalysisLoading, type DeckAnalysisStage } from "@/components/deck/deck-analysis-loading";
import { DeckReviewView, type DeckTermFinding } from "@/components/deck-review-view";
import type { SlideMetric, StructureItem } from "@/components/types";

const MOCK_SLIDES: SlideMetric[] = [
  { slide_no: 1, title: "Slide 1", word_count: 22, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 2, title: "Slide 2", word_count: 30, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 3, title: "Slide 3", word_count: 28, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 4, title: "Slide 4", word_count: 78, min_font_size_pt: 20, numbers: [], flags: { dense: true, small_font: false } },
  { slide_no: 5, title: "Slide 5", word_count: 35, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 6, title: "Slide 6", word_count: 96, min_font_size_pt: 20, numbers: [], flags: { dense: true, small_font: false } },
  { slide_no: 7, title: "Slide 7", word_count: 36, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 8, title: "Slide 8", word_count: 32, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 9, title: "Slide 9", word_count: 64, min_font_size_pt: 11, numbers: [], flags: { dense: false, small_font: true } },
  { slide_no: 10, title: "Slide 10", word_count: 26, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 11, title: "Slide 11", word_count: 38, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 12, title: "Slide 12", word_count: 20, min_font_size_pt: 20, numbers: [], flags: { dense: false, small_font: false } },
];

const MOCK_STRUCTURE: StructureItem[] = [
  { id: "section:masalah di awal", label: "Masalah di awal", pass: true, slide_no: null, note: "Latar belakang dan masalah dijelaskan sejak awal." },
  { id: "section:tujuan jelas", label: "Tujuan jelas", pass: true, slide_no: null, note: "Tujuan penelitian tercantum jelas." },
  { id: "section:metode sebelum hasil", label: "Metode sebelum hasil", pass: true, slide_no: null, note: "Urutan metode mendahului hasil." },
  { id: "section:ada data/bukti", label: "Ada data/bukti", pass: false, slide_no: 6, note: "baru muncul di slide 6" },
  { id: "section:ada kesimpulan", label: "Ada kesimpulan", pass: true, slide_no: null, note: "Ringkasan penutup tersedia." },
];

const MOCK_FINDINGS: DeckTermFinding[] = [
  { term: "akurasi tinggi", slideNo: 7, advice: "sebutkan angkanya, mis. akurasi 92%" },
  { term: "user friendly", slideNo: 3, advice: "mudah digunakan" },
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
      <main className="mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] py-8 sm:py-10">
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
            busy={false}
            error={null}
            slides={MOCK_SLIDES}
            meta="Lomba · Juri lomba · Teknik · 7 menit"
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
