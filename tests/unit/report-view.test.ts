import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PracticeView } from "@/components/practice-view";
import { ReportView } from "@/components/report-view";
import type { Practice, PracticeViewProps, Report } from "@/components/types";
import { DISCLAIMER } from "@/lib/report";

const SAMPLE_REPORT: Report = {
  session_id: "sess-1",
  total_score: 79.4,
  summary: "Jawaban sudah menyentuh inti pertanyaan, tinggal perkuat bukti angka pada bagian metode.",
  weights: {
    basis: "rubrik",
    source: "SK skripsi UNAS dan lembar penilaian sidang Trunojoyo",
    groups: { tanya_jawab: 0.6, penyampaian: 0.3, slide: 0.1 },
  },
  aspects: [
    {
      aspect_id: "ketepatan_jawaban",
      label: "Ketepatan jawaban",
      group: "tanya_jawab",
      score: 84,
      weight: 0.21,
      is_estimate: false,
      evidence: [{ type: "quote", text: "Pertanyaan 1: belum menyebut data pendukung (\"uji coba sudah dilakukan di kelas\")" }],
    },
    {
      aspect_id: "kesigapan",
      label: "Kesigapan menjawab",
      group: "tanya_jawab",
      score: 88,
      weight: 0.06,
      is_estimate: false,
      evidence: [
        { type: "metric", text: "Pertanyaan 1: mulai bicara setelah 2.4 detik." },
        { type: "metric", text: "Pertanyaan 2: mulai bicara setelah 6.8 detik." },
      ],
    },
    {
      aspect_id: "waktu_proporsi",
      label: "Waktu dan proporsi",
      group: "penyampaian",
      score: 90,
      weight: 0.12,
      is_estimate: false,
      evidence: [{ type: "metric", text: "Durasi 4:42 dari target 5:00." }],
    },
    {
      aspect_id: "kata_penambal",
      label: "Kata penambal (perkiraan)",
      group: "penyampaian",
      score: null,
      weight: 0,
      is_estimate: true,
      evidence: [],
    },
    {
      aspect_id: "keterbacaan_slide",
      label: "Keterbacaan dan keringkasan slide",
      group: "slide",
      score: 72,
      weight: 0.1,
      is_estimate: false,
      evidence: [{ type: "slide", slide_no: 4, text: "68 kata, huruf terkecil 13 pt" }],
    },
  ],
  info: { wpm: 128, duration_ms: 282_000 },
  advice: [
    {
      aspect_id: "ketepatan_jawaban",
      advice: "Sebutkan angka hasil pengujian sejak kalimat pertama saat menjawab.",
      example_from_user: "Pengujian pada 32 responden menghasilkan akurasi 89%.",
    },
    {
      aspect_id: "keterbacaan_slide",
      advice: "Pecah poin di slide 4 menjadi dua slide agar teks lebih mudah dipindai.",
      example_from_user: null,
    },
  ],
  transcript: { presentation: "Selamat pagi Bapak dan Ibu penguji. Hari ini saya memaparkan hasil pengujian sistem." },
  qa_turns: [
    { seq: 1, question_text: "Mengapa memilih metode ini?", answer_text: "Karena sesuai dengan ukuran sampel.", is_followup: false },
    { seq: 2, question_text: "Berapa jumlah sampel pastinya?", answer_text: null, is_followup: true },
  ],
  disclaimer: DISCLAIMER,
};

const SAMPLE_PRACTICE: Practice = {
  id: "prac-1",
  title: "Sidang Bab 3",
  event_type_id: "sidang",
  role_id: "dosen",
  theme_id: "teknik",
  target_duration_sec: 300,
  created_at: "2026-11-26T10:00:00Z",
  last_attempt_at: "2026-11-27T10:00:00Z",
  attempts: [
    { session_id: "sess-1", number: 2, status: "completed", total_score: 79.4, created_at: "2026-11-27T10:00:00Z", answered_count: 2, target_count: 2 },
    { session_id: "sess-0", number: 1, status: "completed", total_score: 68.0, created_at: "2026-11-26T10:00:00Z", answered_count: 2, target_count: 2 },
  ],
};

describe("redesign laporan evaluasi", () => {
  it("merender ikhtisar skor, kategori, catatan penguji, saran bernomor, dan metrik presentasi", () => {
    const html = renderToStaticMarkup(createElement(ReportView, { report: SAMPLE_REPORT }));

    expect(html).toContain("Skor total");
    expect(html).toContain("79");
    expect(html).toContain("/100");
    expect(html).toContain("Tanya jawab");
    expect(html).toContain("Penyampaian");
    expect(html).toContain("Slide");
    expect(html).toContain("Catatan penguji");
    expect(html).toContain(SAMPLE_REPORT.summary);
    expect(html).toContain("Bagaimana skor dihitung?");
    expect(html).toContain("Yang perlu dilatih");
    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("Ketepatan jawaban");
    expect(html).toContain("4:42");
    expect(html).toContain("128");
    expect(html).toContain(DISCLAIMER);
  });

  it("menampilkan dasar bobot di luar bagian yang dilipat", () => {
    const html = renderToStaticMarkup(createElement(ReportView, { report: SAMPLE_REPORT }));
    const basis = html.indexOf(SAMPLE_REPORT.weights.source);
    expect(basis).toBeGreaterThan(-1);
    expect(basis).toBeLessThan(html.indexOf("Bagaimana skor dihitung?"));
  });

  it("tidak mengulang kalimat mock generik dan memprioritaskan nama aspek, bukti, dan panduan umum", () => {
    const genericReport: Report = {
      ...SAMPLE_REPORT,
      advice: [
        { aspect_id: "ketepatan_jawaban", advice: "Latih bagian ini sekali lagi.", example_from_user: null },
        { aspect_id: "keterbacaan_slide", advice: "Latih bagian ini sekali lagi.", example_from_user: null },
      ],
    };
    const html = renderToStaticMarkup(createElement(ReportView, { report: genericReport }));

    expect(html).not.toContain("Latih bagian ini sekali lagi.");
    expect(html).toContain("Ketepatan jawaban");
    expect(html).toContain("Keterbacaan dan keringkasan slide");
    expect(html).toContain("Panduan latihan umum:");
    expect(html).toContain("68 kata, huruf terkecil 13 pt");
  });

  it("tetap menyediakan aksi ubah nama, ulangi, hapus, dan pemilih percobaan di header laporan", () => {
    const noop = () => {};
    const html = renderToStaticMarkup(
      createElement(
        PracticeView,
        {
          practice: SAMPLE_PRACTICE,
          name: "Sidang Bab 3",
          settings: "Sidang · Dosen penguji · Teknik · 5 menit",
          selectedSessionId: "sess-1",
          onSelectAttempt: noop,
          editing: false,
          nameDraft: "Sidang Bab 3",
          saving: false,
          error: null,
          onEditName: noop,
          onNameDraftChange: noop,
          onSaveName: noop,
          onCancelEdit: noop,
          onRepeat: noop,
          onDelete: noop,
        } as unknown as PracticeViewProps,
        createElement(ReportView, { report: SAMPLE_REPORT }),
      ),
    );

    expect(html).toContain("Sidang Bab 3");
    expect(html).toContain("Opsi lainnya");
    expect(html).toContain("Ulangi latihan ini");
    expect(html).toContain("Percobaan 2");
    expect(html).toContain("Percobaan 1");
  });
});
