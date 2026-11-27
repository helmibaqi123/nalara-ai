import type { AspectItem, QaTurnRow, ReportPageData } from "@/components/report/types";

const s = (min: number, sec = 0) => (min * 60 + sec) * 1000;

const aspects: AspectItem[] = [
  { id: "kepadatan", label: "Kepadatan teks", group: "deck", score: 70, delta: 5, isEstimate: false, note: "3 slide terlalu padat.", chips: ["slide 4, 6, 9"], metric: { kind: "range", min: 0, max: 120, idealMin: 0, idealMax: 40, value: 96, valueLabel: "96", caption: "maks 96 kata/slide · ideal ≤ 40", warn: true } },
  { id: "keterbacaan", label: "Keterbacaan visual", group: "deck", score: 85, delta: 2, isEstimate: false, note: "Huruf di slide 9 kekecilan.", chips: ["slide 9"], metric: { kind: "range", min: 8, max: 28, idealMin: 18, idealMax: 28, value: 11, valueLabel: "11", caption: "huruf terkecil 11pt · ideal ≥ 18pt", warn: true } },
  { id: "alur", label: "Alur logis", group: "deck", score: 80, delta: 0, isEstimate: false, note: "Data baru muncul di slide 6.", chips: ["slide 6"], metric: { kind: "dots", passed: 4, total: 5 } },
  { id: "istilah", label: "Kesesuaian istilah", group: "deck", score: 75, delta: 5, isEstimate: false, note: "2 istilah kurang tepat untuk bidang Teknik.", chips: ["‘akurasi tinggi’ · slide 7"] },
  { id: "tempo", label: "Kecepatan bicara", group: "penyampaian", score: 58, delta: -4, isEstimate: false, note: "Tempo naik di tengah presentasi.", chips: ["menit 02:10–03:40 · slide 4"], metric: { kind: "range", min: 90, max: 200, idealMin: 110, idealMax: 150, value: 182, valueLabel: "182", caption: "182 kata/menit · ideal 110–150", warn: true } },
  { id: "penambal", label: "Kata penambal", group: "penyampaian", score: 66, delta: 6, isEstimate: false, note: "Paling sering ‘eee’ dan ‘kayak’.", chips: ["menit 03:12"], metric: { kind: "range", min: 0, max: 10, idealMin: 0, idealMax: 3, value: 7, valueLabel: "7", caption: "7 per menit · ideal ≤ 3", warn: true } },
  { id: "jeda", label: "Jeda & artikulasi", group: "penyampaian", score: 70, delta: null, isEstimate: true, note: "Diukur tidak langsung, pakai sebagai petunjuk.", chips: [] },
  { id: "ketergantungan", label: "Ketergantungan pada slide", group: "penyampaian", score: 62, delta: 8, isEstimate: false, note: "Slide 6 dibacakan hampir kata per kata.", chips: ["slide 6"], metric: { kind: "range", min: 0, max: 100, idealMin: 0, idealMax: 60, value: 93, valueLabel: "93", caption: "kemiripan 93% · ideal ≤ 60%", warn: true } },
  { id: "waktu", label: "Manajemen waktu", group: "penyampaian", score: 88, delta: 3, isEstimate: false, note: "Slide 10 cuma 4 detik.", chips: ["slide 10"], metric: { kind: "range", min: 330, max: 510, idealMin: 378, idealMax: 462, value: 408, valueLabel: "6:48", caption: "6:48 dari 7:00 · ideal ±10%", warn: false } },
  { id: "bahasa", label: "Bahasa & sikap", group: "penyampaian", score: 80, delta: 0, isEstimate: false, note: "Beberapa kata tidak baku.", chips: ["‘nggak’ · menit 05:02"] },
  { id: "cakupan", label: "Cakupan materi", group: "penyampaian", score: 60, delta: -5, isEstimate: false, note: "Angka di slide 5 tertulis 45%, diucapkan 54%.", chips: ["menit 03:58 · slide 5"] },
  { id: "relevansi", label: "Ketepatan & relevansi", group: "tanya_jawab", score: 82, delta: 12, isEstimate: false, note: "3 dari 4 jawaban langsung ke inti.", chips: [], metric: { kind: "dots", passed: 3, total: 4 } },
  { id: "konsep", label: "Penguasaan konsep", group: "tanya_jawab", score: 75, delta: 5, isEstimate: false, note: "1 jawaban terdengar menebak.", chips: ["jawaban #3"], metric: { kind: "dots", passed: 3, total: 4 } },
  { id: "data", label: "Jawaban berbasis data", group: "tanya_jawab", score: 50, delta: 10, isEstimate: false, note: "2 jawaban belum nyebut data.", chips: ["‘kayaknya sih sekitar segitu...’ · jawaban #2"], metric: { kind: "dots", passed: 2, total: 4 } },
  { id: "struktur", label: "Struktur jawaban", group: "tanya_jawab", score: 70, delta: 6, isEstimate: false, note: "Jawaban #2 muter dulu sebelum ke inti.", chips: ["jawaban #2"], metric: { kind: "dots", passed: 3, total: 4 } },
  { id: "tenang", label: "Ketenangan & kesiapan", group: "tanya_jawab", score: 72, delta: 4, isEstimate: false, note: "Diam lebih lama sebelum jawaban #3.", chips: ["jawaban #3"], metric: { kind: "range", min: 0, max: 8, idealMin: 2, idealMax: 2, value: 6, valueLabel: "6", caption: "diam 6 dtk sebelum jawaban #3 · biasanya 2 dtk", warn: true } },
];

const all = { inti: true, topik: true, konsisten: true, data: true, struktur: true, tidakMenebak: true };
const turns: QaTurnRow[] = [
  { id: "#1", isFollowup: false, checks: all, silenceSec: 2 },
  {
    id: "#2",
    isFollowup: false,
    checks: { ...all, inti: false, data: false, struktur: false },
    silenceSec: 3,
    detail: {
      question: "Apa dampak aplikasi ini bagi pengguna?",
      answer: "Ya... kayaknya sih sekitar segitu, banyak yang terbantu, terus juga...",
      suggestion: ["Inti: 68% pengguna uji coba lebih cepat menyelesaikan tugas.", "Alasan: ...", "Bukti: hasil uji di slide 8."],
    },
  },
  { id: "#2a", isFollowup: true, checks: { ...all, data: false }, silenceSec: 2 },
  { id: "#3", isFollowup: false, checks: { ...all, konsisten: false, tidakMenebak: false }, silenceSec: 6 },
  { id: "#4", isFollowup: false, checks: all, silenceSec: 1 },
];

export const MOCK_REPORT_PAGE: ReportPageData = {
  sessionId: "s5",
  meta: "24 Nov 2026 · Lomba · Juri lomba · Teknik · 7 menit",
  total: 72,
  totalDelta: 6,
  groups: [
    { id: "deck", label: "Deck", score: 78, weight: 0.2, delta: 4 },
    { id: "penyampaian", label: "Penyampaian", score: 64, weight: 0.3, delta: 2 },
    { id: "tanya_jawab", label: "Tanya jawab", score: 74, weight: 0.5, delta: 10 },
  ],
  examinerNote:
    "Pembukaanmu jelas dan jawabanmu soal metode kuat. Yang paling perlu dilatih: tempo bicara dan menyebut data saat ditanya.",
  whySubtitle: "Buat juri lomba, tanya jawab paling menentukan.",
  timeline: {
    summary: "Kamu paling ngebut di slide 4 dan membacakan slide 6.",
    durationMs: s(6, 48),
    targetMs: s(7),
    idealWpm: [110, 150],
    wpm: [
      { atMs: 0, wpm: 118 }, { atMs: s(1), wpm: 124 }, { atMs: s(1, 30), wpm: 127 }, { atMs: s(2, 10), wpm: 148 },
      { atMs: s(2, 40), wpm: 182 }, { atMs: s(3, 10), wpm: 179 }, { atMs: s(3, 40), wpm: 165 }, { atMs: s(4), wpm: 128 },
      { atMs: s(4, 30), wpm: 122 }, { atMs: s(5), wpm: 118 }, { atMs: s(5, 40), wpm: 115 }, { atMs: s(6, 20), wpm: 126 },
      { atMs: s(6, 48), wpm: 121 },
    ],
    fillersMs: [s(0, 12), s(0, 40), s(1, 15), s(1, 38), s(2), s(2, 30), s(2, 50), s(3), s(3, 6), s(3, 10), s(3, 12), s(3, 16), s(3, 22), s(3, 28), s(3, 50), s(4, 20), s(4, 50), s(5, 15), s(5, 50), s(6, 12), s(6, 35)],
    pauses: [{ startMs: s(1, 20), endMs: s(1, 27) }, { startMs: s(5, 38), endMs: s(5, 45) }],
    slides: [
      { no: 1, startMs: 0, endMs: s(0, 24) }, { no: 2, startMs: s(0, 24), endMs: s(0, 58) },
      { no: 3, startMs: s(0, 58), endMs: s(2, 2) }, { no: 4, startMs: s(2, 2), endMs: s(3, 41) },
      { no: 5, startMs: s(3, 41), endMs: s(4, 31) }, { no: 6, startMs: s(4, 31), endMs: s(5, 25), readPct: 93 },
      { no: 7, startMs: s(5, 25), endMs: s(5, 50) }, { no: 8, startMs: s(5, 50), endMs: s(6, 13) },
      { no: 9, startMs: s(6, 13), endMs: s(6, 28) }, { no: 10, startMs: s(6, 28), endMs: s(6, 32), tooShort: true },
      { no: 11, startMs: s(6, 32), endMs: s(6, 42) }, { no: 12, startMs: s(6, 42), endMs: s(6, 48) },
    ],
    markers: [
      { n: 1, atMs: s(2, 10), label: "Ngebut 182 kata/menit" },
      { n: 2, atMs: s(3, 58), label: "45% diucapkan 54%", quote: "...sekitar lima puluh empat persen responden...", meta: "menit 03:58 · slide 5 tertulis 45%" },
      { n: 3, atMs: s(6, 30), label: "Terlalu cepat, 4 detik" },
    ],
  },
  aspects,
  qa: { summary: "Jawaban #2 paling perlu diperbaiki.", typicalSilenceSec: 2, turns },
  advice: [
    { text: "Pelankan tempo di bagian hasil. Coba jeda satu napas tiap pindah slide.", chip: { label: "Lihat ① di timeline", href: "#timeline" } },
    { text: "Jangan bacakan slide 6. Ringkas jadi 3 kata kunci, lalu jelaskan dengan kalimatmu.", chip: { label: "slide 6", href: "#timeline" } },
    { text: "Saat ditanya dampak, mulai dari angka di slide 8.", chip: { label: "Lihat jawaban #2", href: "#giliran-2" } },
  ],
  transcript: {
    presentation: [
      { atMs: s(0, 12), text: "Selamat pagi, eee saya Rina dari Teknik Informatika. Hari ini saya akan menjelaskan aplikasi latihan sidang yang kami kembangkan." },
      { atMs: s(3, 12), text: "Jadi kayak, hasil ujinya eee kayak naik gitu, terus eee kami bandingkan dengan metode lama, kayak waktunya turun." },
      { atMs: s(3, 58), text: "Dari uji coba, sekitar lima puluh empat persen responden menyatakan prosesnya lebih cepat dibanding cara manual." },
    ],
    qa: [
      { question: "Bagaimana Anda memvalidasi angka 45% pada slide 5?", answer: "Dari survei 120 responden setelah uji coba dua minggu." },
      { question: "Apa dampak aplikasi ini bagi pengguna?", answer: "Ya... kayaknya sih sekitar segitu, banyak yang terbantu, terus juga..." },
    ],
    fillerWords: ["eee", "kayak"],
  },
  disclaimer: "Laporan ini alat latihan. AI bisa keliru dan nggak menggantikan penilaian dosen atau juri.",
};
