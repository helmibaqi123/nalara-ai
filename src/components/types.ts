// Kontrak antara komponen tampilan (src/components) dan logika (src/features, src/lib).
// Kedua sisi mengimpor tipe dari sini.
import type { MouseEvent, ReactNode, RefObject } from "react";

import type { SlideMetric } from "@/lib/analysis/deck-metrics";
import type { Enums } from "@/lib/supabase/types";

export type { SlideMetric };
export type SessionStatus = Enums["session_status"];

export type Option = { id: string; label: string };
export type EventTypeOption = Option & { allowed_roles: string[] };

export type GoogleButtonViewProps = { busy: boolean; failed: boolean; onSignIn: () => void };

export type ConsentViewProps = {
  text: string;
  ageChecked: boolean;
  dataChecked: boolean;
  busy: boolean;
  error: string | null;
  onAgeChange: (checked: boolean) => void;
  onDataChange: (checked: boolean) => void;
  onSubmit: () => void;
};

/** Kerangka halaman setelah login: navigasi (logo, Latihan baru, Riwayat, Akun) lalu isi. */
export type AppShellViewProps = { children: ReactNode };

/** Pesan satu baris untuk memuat, gagal, atau keadaan khusus, dengan satu tombol/tautan opsional. */
export type StatusViewProps = {
  message: string;
  /** "status" = info atau memuat (role="status"); "alert" = gagal (role="alert"). */
  tone: "status" | "alert";
  busy?: boolean;
  /** Ada `href` → tautan; ada `onAction` → tombol. */
  action?: { label: string; href?: string; onAction?: () => void };
};

/** Bagian atas halaman sesi. settings: "Sidang · Dosen penguji · Teknik · 5 menit"; date sudah berbentuk teks. */
export type SessionHeaderViewProps = { name: string; settings: string; date: string };

export type PracticeHeaderViewProps = { name: string; remaining: number; dailyLimit: number };

export type SessionFormValues = { eventType: string; role: string; theme: string; minutes: string };

export type SessionFormViewProps = {
  eventTypes: EventTypeOption[];
  /** Sudah disaring sesuai jenis acara yang dipilih. */
  roles: Option[];
  themes: Option[];
  values: SessionFormValues;
  /** Sesi sudah dibuat: hanya file deck yang boleh diganti. */
  locked: boolean;
  busy: boolean;
  canSubmit: boolean;
  error: string | null;
  /** Nama file deck terpilih; null = belum ada. Tampilkan: deck contoh tidak muncul di input file. */
  fileName: string | null;
  /** Tautan unduh deck contoh. */
  sampleHref: string;
  onUseSample: () => void;
  onChange: (field: keyof SessionFormValues, value: string) => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  /** true = menekan tombol akan membuat latihan di server dan memakai 1 jatah. */
  chargesQuota?: boolean;
};

export type Relevance = "sesuai" | "sebagian" | "tidak";
/**
 * label = nama bagian untuk ditampilkan (jangan tampilkan id).
 * id "sections_ordered" menilai urutan: pass true = runtut, slide_no selalu null.
 */
export type StructureItem = { id: string; label: string; pass: boolean; slide_no: number | null; note: string };

export type DeckReviewViewProps = {
  slides: SlideMetric[];
  /** null = penilaian AI belum tersedia. */
  relevance: Relevance | null;
  relevanceReason: string | null;
  structureItems: StructureItem[];
  busy: boolean;
  error: string | null;
  onReplaceDeck: () => void;
  onContinue: () => void;
};

export type MicStatus = "idle" | "listening" | "detected";

export type MicTestViewProps = {
  status: MicStatus;
  /** 0 sampai 1 */
  level: number;
  starting?: boolean;
  /** Peringatan volume yang sudah distabilkan beberapa detik (bukan dari level sesaat). */
  warning?: "low" | "high" | null;
  error: string | null;
  onStart: () => void;
  onContinue: () => void;
};

export type PresenterViewProps = {
  /** WAJIB dipasang pada <canvas>; slide digambar ke sini. Lebar mengikuti elemen induk. */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  slide: number;
  totalSlides: number;
  elapsedMs: number;
  targetMs: number;
  recording: boolean;
  onStart: () => void;
  onStop: () => void;
  onPrevious: () => void;
  onNext: () => void;
};

export type UploadViewProps = { busy: boolean; error: string | null; onRetry: () => void };

export type AnalyzingViewProps = {
  busy: boolean;
  error: string | null;
  /** false = rekaman sudah tidak ada, hanya bisa rekam ulang. */
  canRetry: boolean;
  onRetry: () => void;
  onRecordAgain: () => void;
};

export type QaPhase = "speaking" | "ready" | "recording" | "thinking";

export type QaViewProps = {
  answeredCount: number;
  targetCount: number;
  /** Selalu ditampilkan, walau pertanyaan juga dibacakan. */
  questionText: string;
  isFollowup: boolean;
  phase: QaPhase;
  busy?: boolean;
  elapsedMs: number;
  /** Batas panjang jawaban; tampilkan hitungan dan peringatan menjelang habis. */
  maxMs: number;
  error: string | null;
  /** true = jawaban terakhir sudah tersimpan tetapi belum dinilai; tampilkan "Kirim ulang jawaban terakhir". */
  canResend: boolean;
  onResend: () => void;
  onReplay: () => void;
  onStartAnswer: () => void;
  onStopAnswer: () => void;
  onEnd: () => void;
};

export type GroupId = "tanya_jawab" | "penyampaian" | "slide";

export type Evidence = {
  type: "quote" | "slide" | "metric";
  text: string;
  at_ms?: number | null;
  slide_no?: number | null;
};

export type AspectScore = {
  aspect_id: string;
  label: string;
  group: GroupId;
  /** null = gagal diukur. Jangan ditampilkan sebagai 0. */
  score: number | null;
  /** 0 sampai 1 */
  weight: number;
  /** true = tampilkan label "perkiraan". */
  is_estimate: boolean;
  evidence: Evidence[];
};

export type Report = {
  session_id: string;
  total_score: number;
  summary: string;
  weights: { basis: "rubrik" | "penalaran"; source: string; groups: Record<GroupId, number> };
  aspects: AspectScore[];
  /** Hanya info, tidak dinilai. */
  info: { wpm: number; duration_ms: number };
  advice: { aspect_id: string; advice: string; example_from_user: string | null }[];
  transcript: { presentation: string };
  qa_turns: { seq: number; question_text: string; answer_text: string | null; is_followup: boolean }[];
  disclaimer: string;
};

export type ReportViewProps = { report: Report };

/** Satu percobaan = satu sesi dengan laporan sendiri. */
export type PracticeAttempt = {
  session_id: string;
  /** 1 = percobaan pertama. */
  number: number;
  /** Hanya qa_in_progress, scoring, atau completed yang tampil. */
  status: SessionStatus;
  total_score: number | null;
  created_at: string;
  /** Pertanyaan utama yang sudah dijawab (berguna saat qa_in_progress). */
  answered_count: number;
  target_count: number;
};

/** Satu latihan: pengaturan yang sama, satu atau lebih percobaan. */
export type Practice = {
  id: string;
  /** null = belum ada nama; tampilkan nama cadangan (lihat lib/practice-name.ts). */
  title: string | null;
  event_type_id: string;
  role_id: string;
  theme_id: string;
  target_duration_sec: number;
  created_at: string;
  last_attempt_at: string;
  /** Terbaru dulu; minimal satu. */
  attempts: PracticeAttempt[];
};

/** Saran utama percobaan selesai terakhir, ditampilkan saat mengulang. */
export type PreviousAdvice = { attempt_number: number; total_score: number; items: { label: string; advice: string }[] };

/** Tampil di atas form dan tes mikrofon saat mengulang latihan. previous null = belum ada laporan. */
export type RepeatNoticeViewProps = {
  name: string;
  previous: PreviousAdvice | null;
  /** Dipanggil saat tautan "Buat latihan baru" diklik, agar bisa meminta konfirmasi lebih dulu. */
  onNewPractice?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export type HistoryViewProps = {
  /** Sudah disaring dan diurutkan (terakhir dilatih paling atas). */
  items: Practice[];
  eventTypes: Option[];
  roles: Option[];
  themes: Option[];
  loading: boolean;
  error: string | null;
  /** true bila ada latihan, tetapi tidak ada yang cocok dengan pencarian. */
  noMatch: boolean;
  query: string;
  /** "" = semua jenis acara. */
  eventFilter: string;
  onQueryChange: (value: string) => void;
  onEventFilterChange: (value: string) => void;
  onOpen: (practiceId: string) => void;
  onRetry?: () => void;
};

/** Halaman satu latihan. `children` = laporan (atau tombol lanjutkan) percobaan terpilih. */
export type PracticeViewProps = {
  practice: Practice;
  name: string;
  /** Sudah berbentuk teks: "Sidang · Dosen penguji · Teknik · 5 menit". */
  settings: string;
  selectedSessionId: string;
  onSelectAttempt: (sessionId: string) => void;
  editing: boolean;
  nameDraft: string;
  saving: boolean;
  error: string | null;
  onEditName: () => void;
  onNameDraftChange: (value: string) => void;
  onSaveName: () => void;
  onCancelEdit: () => void;
  onRepeat: () => void;
  onDelete: () => void;
  children: ReactNode;
};

/** Halaman akun: info singkat dan hapus akun. */
export type AccountViewProps = {
  name: string;
  email: string;
  remaining: number;
  dailyLimit: number;
  /** Pengguna harus mengetik "HAPUS" persis. */
  confirmText: string;
  deleting: boolean;
  error: string | null;
  onConfirmTextChange: (value: string) => void;
  onDelete: () => void;
};

/** Tombol di bawah laporan setelah latihan. `naming` = kotak nama sedang tampil. */
export type FinishViewProps = {
  naming: boolean;
  name: string;
  saving: boolean;
  error: string | null;
  onNameChange: (value: string) => void;
  onRepeat: () => void;
  onFinish: () => void;
  onSave: () => void;
};
