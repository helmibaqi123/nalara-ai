// Ringkasan tipe database dari generator Supabase (proyek seventx, migration 20261126182809).
// Perbarui setiap kali ada migration baru.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

type Owned = { session_id: string; user_id: string };

export type Enums = {
  consent_kind: "age_18" | "data_processing";
  session_status:
    | "draft"
    | "deck_checked"
    | "analyzing_presentation"
    | "qa_in_progress"
    | "scoring"
    | "completed"
    | "failed"
    | "abandoned";
  job_status: "pending" | "done" | "failed";
  relevance_level: "sesuai" | "sebagian" | "tidak";
  recording_kind: "presentation" | "answer";
  recording_status: "pending_upload" | "uploaded" | "transcribed" | "deleted" | "failed";
  turn_status: "asked" | "answered" | "evaluated" | "failed";
  aspect_group: "tanya_jawab" | "penyampaian" | "slide";
};

export type SessionRow = {
  id: string;
  user_id: string;
  status: Enums["session_status"];
  failed_stage: string | null;
  event_type_id: string;
  role_id: string;
  theme_id: string;
  target_duration_sec: number;
  content_version: string;
  deck_file_hash: string | null;
  deck_slide_count: number | null;
  deck_override: boolean;
  qa_question_target: number;
  presentation_duration_ms: number | null;
  total_score: number | null;
  completed_at: string | null;
  /** Percobaan pertama dari latihan yang diulang; null untuk percobaan pertama. */
  repeat_of: string | null;
  /** Nama latihan; diisi pada percobaan pertama. */
  title: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      profiles: Table<
        { id: string; display_name: string | null; daily_session_quota: number; created_at: string; updated_at: string },
        "id"
      >;
      consents: Table<
        { id: string; user_id: string; kind: Enums["consent_kind"]; version: string; accepted_at: string },
        "user_id" | "kind" | "version"
      >;
      sessions: Table<
        SessionRow,
        | "user_id"
        | "event_type_id"
        | "role_id"
        | "theme_id"
        | "target_duration_sec"
        | "content_version"
        | "qa_question_target"
      >;
      deck_slides: Table<
        Owned & {
          id: string;
          slide_no: number;
          title: string | null;
          text: string | null;
          word_count: number;
          min_font_size_pt: number | null;
          numbers: Json;
          flags: Json;
          created_at: string;
        },
        "session_id" | "user_id" | "slide_no"
      >;
      deck_reviews: Table<
        Owned & {
          status: Enums["job_status"];
          relevance: Enums["relevance_level"] | null;
          relevance_reason: string | null;
          structure_items: Json | null;
          llm_meta: Json | null;
          created_at: string;
          updated_at: string;
        },
        "session_id" | "user_id"
      >;
      recordings: Table<
        Owned & {
          id: string;
          kind: Enums["recording_kind"];
          qa_turn_id: string | null;
          storage_path: string;
          mime_type: string;
          duration_ms: number | null;
          size_bytes: number | null;
          status: Enums["recording_status"];
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        },
        "session_id" | "user_id" | "kind" | "storage_path" | "mime_type"
      >;
      transcripts: Table<
        Owned & {
          id: string;
          recording_id: string;
          text: string;
          words: Json;
          stt_meta: Json | null;
          created_at: string;
        },
        "session_id" | "user_id" | "recording_id" | "text"
      >;
      slide_events: Table<
        Owned & { id: string; seq: number; slide_no: number; offset_ms: number; created_at: string },
        "session_id" | "user_id" | "seq" | "slide_no" | "offset_ms"
      >;
      presentation_analyses: Table<
        Owned & {
          metrics: Json;
          language_findings: Json | null;
          coverage_findings: Json | null;
          speech_structure: Json | null;
          analysis_version: string;
          llm_meta: Json | null;
          created_at: string;
          updated_at: string;
        },
        "session_id" | "user_id" | "metrics" | "analysis_version"
      >;
      qa_turns: Table<
        Owned & {
          id: string;
          seq: number;
          parent_turn_id: string | null;
          question_text: string;
          slide_nos: Json;
          is_challenge: boolean;
          status: Enums["turn_status"];
          answer_text: string | null;
          silence_before_ms: number | null;
          evaluation: Json | null;
          llm_meta: Json | null;
          asked_at: string;
          answered_at: string | null;
          updated_at: string;
        },
        "session_id" | "user_id" | "seq" | "question_text"
      >;
      aspect_scores: Table<
        Owned & {
          id: string;
          aspect_id: string;
          aspect_group: Enums["aspect_group"];
          score: number | null;
          weight: number;
          is_estimate: boolean;
          evidence: Json;
          created_at: string;
        },
        "session_id" | "user_id" | "aspect_id" | "aspect_group" | "weight"
      >;
      reports: Table<
        Owned & {
          total_score: number;
          summary: string | null;
          advice: Json;
          weight_basis: Json;
          scoring_version: string;
          llm_meta: Json | null;
          created_at: string;
        },
        "session_id" | "user_id" | "total_score" | "weight_basis" | "scoring_version"
      >;
      api_usage: Table<
        {
          id: number;
          user_id: string | null;
          session_id: string | null;
          kind: "llm" | "stt" | "session";
          provider: string | null;
          model: string | null;
          prompt_id: string | null;
          tokens_in: number | null;
          tokens_out: number | null;
          audio_seconds: number | null;
          latency_ms: number | null;
          status: "ok" | "error";
          created_at: string;
        },
        "kind"
      >;
      idempotency_keys: Table<
        {
          user_id: string;
          key: string;
          endpoint: string;
          request_hash: string;
          response_status: number | null;
          response_body: Json | null;
          locked_until: string | null;
          created_at: string;
        },
        "user_id" | "key" | "endpoint" | "request_hash"
      >;
    };
    Views: Record<never, never>;
    Functions: {
      create_session_with_quota: {
        Args: {
          p_user_id: string;
          p_event_type_id: string;
          p_role_id: string;
          p_theme_id: string;
          p_target_duration_sec: number;
          p_content_version: string;
          p_qa_question_target: number;
        };
        Returns: SessionRow;
      };
    };
    Enums: Enums;
    CompositeTypes: Record<never, never>;
  };
};
