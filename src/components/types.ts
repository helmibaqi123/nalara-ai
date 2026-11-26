// KONTRAK antara tampilan (frontend) dan logika (backend). Lihat contract.md.
// Ubah hanya setelah disepakati berdua: kedua sisi mengimpor tipe dari sini.
import type { RefObject } from "react";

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
  onChange: (field: keyof SessionFormValues, value: string) => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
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
  onReplaceDeck: () => void;
  onContinue: () => void;
};

export type MicStatus = "idle" | "listening" | "detected";

export type MicTestViewProps = {
  status: MicStatus;
  /** 0 sampai 1 */
  level: number;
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

export type AnalyzingViewProps = { busy: boolean; error: string | null; onRetry: () => void };

export type QaPhase = "speaking" | "ready" | "recording" | "thinking";

export type QaViewProps = {
  answeredCount: number;
  targetCount: number;
  /** Selalu ditampilkan, walau pertanyaan juga dibacakan. */
  questionText: string;
  isFollowup: boolean;
  phase: QaPhase;
  elapsedMs: number;
  /** Batas panjang jawaban; tampilkan hitungan dan peringatan menjelang habis. */
  maxMs: number;
  error: string | null;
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

export type SessionSummary = {
  id: string;
  status: SessionStatus;
  event_type_id: string;
  role_id: string;
  theme_id: string;
  target_duration_sec: number;
  total_score: number | null;
  created_at: string;
};

export type HistoryViewProps = {
  items: SessionSummary[];
  eventTypes: Option[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  onLoadMore: () => void;
  onOpen: (sessionId: string) => void;
  onDelete: (sessionId: string) => void;
};
