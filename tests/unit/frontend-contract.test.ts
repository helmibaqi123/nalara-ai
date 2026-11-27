import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AnalyzingView } from "@/components/analyzing-view";
import { DeckReviewView } from "@/components/deck-review-view";
import { QaView } from "@/components/qa-view";
import type { QaViewProps } from "@/components/types";
import { ANSWER_MAX_MS, ANSWER_WARNING_MS } from "@/lib/limits";

const noop = () => {};
const qa: QaViewProps = {
  answeredCount: 1, targetCount: 3, questionText: "Apa bukti hasilnya?", isFollowup: false,
  phase: "ready", elapsedMs: 0, maxMs: ANSWER_MAX_MS, error: null, canResend: true,
  onResend: noop, onReplay: noop, onStartAnswer: noop, onStopAnswer: noop, onEnd: noop,
};

describe("penghubung tampilan frontend dengan alur main", () => {
  it("menawarkan kirim ulang jawaban tersimpan saat siap, tanpa merekam lagi", () => {
    const html = renderToStaticMarkup(createElement(QaView, qa));
    expect(html).toContain("Kirim ulang jawaban terakhir");
    expect(html).toContain("Apa bukti hasilnya?");
    expect(html).toContain("Akhiri tanya jawab");
    const recording = renderToStaticMarkup(createElement(QaView, { ...qa, phase: "recording" }));
    expect(recording).not.toContain("Kirim ulang jawaban terakhir");
  });

  it("menampilkan batas dan peringatan jawaban sesuai batas server", () => {
    const html = renderToStaticMarkup(createElement(QaView, {
      ...qa, phase: "recording", elapsedMs: ANSWER_MAX_MS - ANSWER_WARNING_MS,
    }));
    expect(html).toContain("Waktu hampir habis: jawaban terkirim otomatis.");
    expect(html).toContain("dari 2:00");
  });

  it("hanya menawarkan rekam ulang ketika audio analisis sudah tidak tersedia", () => {
    const html = renderToStaticMarkup(createElement(AnalyzingView, {
      busy: false, error: "Rekaman sudah tidak tersedia.", canRetry: false,
      onRetry: noop, onRecordAgain: noop,
    }));
    expect(html).toContain("Rekam ulang");
    expect(html).not.toContain("Coba analisis lagi");
    expect(html).not.toContain("Rekamanmu aman");
  });

  it("tetap menampilkan metrik dan label struktur server untuk deck tidak sesuai", () => {
    const html = renderToStaticMarkup(createElement(DeckReviewView, {
      slides: [{ slide_no: 1, title: "Pembuka", word_count: 77, min_font_size_pt: 14,
        numbers: [], flags: { dense: true, small_font: true } }],
      relevance: "tidak", relevanceReason: "Tema berbeda.",
      structureItems: [{ id: "sections_ordered", label: "Urutan bagian", pass: false,
        slide_no: null, note: "Hasil mendahului metode." }],
      busy: false, error: null, onReplaceDeck: noop, onContinue: noop,
    }));
    expect(html).toContain("Tetap lanjut");
    expect(html).toContain("77 kata");
    expect(html).toContain("Urutan bagian");
    expect(html).toContain("perlu dirapikan");
    expect(html).toContain("Hasil mendahului metode.");
  });
});
