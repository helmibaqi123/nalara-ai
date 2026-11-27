/**
 * Model data tampilan halaman laporan. Lebih detail dari `Report` (API) karena desain
 * butuh timeline, metrik per aspek, dan selisih dari sesi lalu.
 * Semua angka dihitung kode di server; komponen hanya menampilkan.
 */

export type ReportGroupId = "deck" | "penyampaian" | "tanya_jawab";

export type GroupScore = {
  id: ReportGroupId;
  label: string;
  score: number;
  /** 0–1, bobot rubrik per role. */
  weight: number;
  delta: number | null;
};

/** Bar rentang: track, zona ideal (butter), dan penanda nilai. */
export type RangeMetric = {
  kind: "range";
  min: number;
  max: number;
  idealMin: number;
  /** Sama dengan idealMin = tampil sebagai garis patokan, bukan zona. */
  idealMax: number;
  value: number;
  valueLabel: string;
  caption: string;
  /** true = di luar ideal (penanda merah dengan "!"). */
  warn: boolean;
};

/** Checklist: titik penuh = terpenuhi, titik silang = belum. */
export type DotsMetric = { kind: "dots"; passed: number; total: number };

export type AspectItem = {
  id: string;
  label: string;
  group: ReportGroupId;
  score: number;
  delta: number | null;
  isEstimate: boolean;
  note: string;
  /** Bukti singkat: nomor slide, menit, atau kutipan. */
  chips: string[];
  metric?: RangeMetric | DotsMetric;
};

export type TimelineMarker = {
  n: number;
  atMs: number;
  label: string;
  quote?: string;
  meta?: string;
};

export type TimelineData = {
  summary: string;
  durationMs: number;
  targetMs: number;
  idealWpm: [number, number];
  wpm: { atMs: number; wpm: number }[];
  fillersMs: number[];
  pauses: { startMs: number; endMs: number }[];
  slides: { no: number; startMs: number; endMs: number; readPct?: number; tooShort?: boolean }[];
  markers: TimelineMarker[];
};

export type QaCheckId = "inti" | "topik" | "konsisten" | "data" | "struktur" | "tidakMenebak";

export type QaTurnRow = {
  id: string;
  isFollowup: boolean;
  checks: Record<QaCheckId, boolean>;
  silenceSec: number;
  detail?: { question: string; answer: string; suggestion: string[] };
};

export type AdviceItem = { text: string; chip: { label: string; href: string } };

export type ReportPageData = {
  sessionId: string;
  meta: string;
  total: number;
  totalDelta: number | null;
  groups: GroupScore[];
  examinerNote: string;
  whySubtitle: string;
  timeline: TimelineData;
  aspects: AspectItem[];
  qa: { summary: string; typicalSilenceSec: number; turns: QaTurnRow[] };
  advice: AdviceItem[];
  transcript: {
    presentation: { atMs: number; text: string }[];
    qa: { question: string; answer: string | null }[];
    fillerWords: string[];
  };
  disclaimer: string;
};
