// Data tiruan untuk merancang tampilan di /pratinjau. Bukan data pengguna sungguhan.
import type { AspectScore, Practice, PreviousAdvice, Report, SlideMetric, StructureItem } from "@/components/types";

export const mockSessionHeader = {
  name: "PantauKolam",
  settings: "Lomba / kompetisi · Juri lomba · Teknik · 5 menit",
  date: "27 Nov 2026",
};

export const mockPreviousAdvice: PreviousAdvice = {
  attempt_number: 1,
  total_score: 62,
  items: [
    { label: "Terpaku pada slide", advice: "Jelaskan slide 2 dengan kata-katamu sendiri." },
    { label: "Waktu dan proporsi", advice: "Persingkat bagian latar belakang." },
  ],
};

export const mockSlides: SlideMetric[] = [
  { slide_no: 1, title: "Latar Belakang", word_count: 22, min_font_size_pt: 24, numbers: [], flags: { dense: false, small_font: false } },
  { slide_no: 2, title: "Metode Penelitian", word_count: 75, min_font_size_pt: 12, numbers: ["30"], flags: { dense: true, small_font: true } },
  { slide_no: 3, title: null, word_count: 8, min_font_size_pt: null, numbers: ["45%"], flags: { dense: false, small_font: false } },
];

export const mockStructure: StructureItem[] = [
  { id: "section:latar_belakang", label: "Latar belakang", pass: true, slide_no: 1, note: "Masalah dijelaskan." },
  { id: "section:kesimpulan", label: "Kesimpulan", pass: false, slide_no: null, note: "tidak terbaca di teks slide" },
  { id: "sections_ordered", label: "Urutan bagian", pass: true, slide_no: null, note: "Urutan bagian runtut." },
];

const aspect = (
  aspect_id: string,
  label: string,
  group: AspectScore["group"],
  weight: number,
  score: number | null,
  extra: Partial<AspectScore> = {},
): AspectScore => ({ aspect_id, label, group, weight, score, is_estimate: false, evidence: [], ...extra });

export const mockReport: Report = {
  session_id: "00000000-0000-4000-8000-000000000001",
  total_score: 74.8,
  summary: "Jawabanmu cukup tepat. Prioritas berikutnya: jangan membaca slide dan rapikan waktu.",
  weights: { basis: "rubrik", source: "Rubrik sidang skripsi", groups: { tanya_jawab: 0.6, penyampaian: 0.3, slide: 0.1 } },
  aspects: [
    aspect("ketepatan_jawaban", "Ketepatan jawaban", "tanya_jawab", 0.21, 80, {
      evidence: [{ type: "quote", text: "buktinya ada pada kelas kontrol", at_ms: 42_000 }],
    }),
    aspect("penguasaan_materi", "Penguasaan materi", "tanya_jawab", 0.18, 70),
    aspect("cara_menjawab", "Cara menjawab", "tanya_jawab", 0.15, 75),
    aspect("kesigapan", "Kesigapan menjawab", "tanya_jawab", 0.06, 90),
    aspect("struktur_alur", "Struktur dan alur", "penyampaian", 0.09, 85),
    aspect("bahasa_sikap", "Bahasa dan sikap", "penyampaian", 0.06, 82),
    aspect("waktu_proporsi", "Waktu dan proporsi", "penyampaian", 0.045, 60, {
      evidence: [{ type: "metric", text: "Durasi 6:10 dari target 5:00" }],
    }),
    aspect("cakupan_materi", "Cakupan materi dan angka", "penyampaian", 0.045, 70),
    aspect("terpaku_slide", "Terpaku pada slide", "penyampaian", 0.03, 55, {
      evidence: [{ type: "slide", text: "Sebagian besar ucapan sama dengan teks slide", slide_no: 2 }],
    }),
    aspect("kata_penambal", "Kata penambal (perkiraan)", "penyampaian", 0.03, null, { is_estimate: true }),
    aspect("keterbacaan_slide", "Keterbacaan dan keringkasan slide", "slide", 0.1, 64),
  ],
  info: { wpm: 112, duration_ms: 370_000 },
  advice: [
    { aspect_id: "terpaku_slide", advice: "Jelaskan slide 2 dengan kata-katamu sendiri.", example_from_user: null },
    { aspect_id: "waktu_proporsi", advice: "Persingkat bagian latar belakang.", example_from_user: null },
  ],
  transcript: { presentation: "Selamat pagi, saya akan memaparkan hasil penelitian..." },
  qa_turns: [
    { seq: 1, question_text: "Mengapa memilih metode ini?", answer_text: "Karena sesuai dengan tujuan...", is_followup: false },
    { seq: 2, question_text: "Apa buktinya?", answer_text: null, is_followup: true },
  ],
  disclaimer: "Penilaian ini umpan balik latihan, bisa keliru, dan bukan pengganti penilaian dosen atau juri.",
};

export const mockPractices: Practice[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    title: "PantauKolam",
    event_type_id: "sidang",
    role_id: "dosen",
    theme_id: "teknik",
    target_duration_sec: 300,
    created_at: "2026-11-26T02:00:00Z",
    last_attempt_at: "2026-11-27T02:00:00Z",
    attempts: [
      { session_id: "00000000-0000-4000-8000-000000000012", number: 2, status: "completed", total_score: 74.8, created_at: "2026-11-27T02:00:00Z", answered_count: 4, target_count: 4 },
      { session_id: "00000000-0000-4000-8000-000000000011", number: 1, status: "completed", total_score: 62, created_at: "2026-11-26T02:00:00Z", answered_count: 4, target_count: 4 },
    ],
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    title: null,
    event_type_id: "lomba",
    role_id: "juri",
    theme_id: "ekonomi",
    target_duration_sec: 600,
    created_at: "2026-11-26T08:00:00Z",
    last_attempt_at: "2026-11-26T08:00:00Z",
    attempts: [
      { session_id: "00000000-0000-4000-8000-000000000002", number: 1, status: "qa_in_progress", total_score: null, created_at: "2026-11-26T08:00:00Z", answered_count: 1, target_count: 4 },
    ],
  },
];
