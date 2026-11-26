"use client";

import { useState, type FormEvent } from "react";

import { AnalyzingView } from "@/components/analyzing-view";
import {
  DeckAnalysisLoading,
  type DeckAnalysisStage,
} from "@/components/deck/deck-analysis-loading";
import { DeckReviewView } from "@/components/deck-review-view";
import type { Relevance, SlideMetric, StructureItem } from "@/components/types";
import { extractDeck, type ExtractedDeck } from "@/features/deck/extract";
import { postJson } from "@/features/practice/api";
import { MicTest } from "@/features/recording/mic-test";
import { Presenter, type Recording } from "@/features/recording/presenter";
import { UploadView } from "@/components/upload-view";
import { createClient } from "@/lib/supabase/browser";

type Option = { id: string; label: string };
type Props = {
  eventTypes: (Option & { allowed_roles: string[] })[];
  roles: Option[];
  themes: Option[];
  referenceHeight: number;
};

type Step = "form" | "analyzing_deck" | "review" | "mic" | "present" | "upload" | "analyzing_presentation" | "done";

type DeckReviewResponse = {
  relevance: Relevance | null;
  relevance_reason: string | null;
  slides: SlideMetric[];
  structure_items: StructureItem[];
};

const field = "rounded-lg border border-neutral-400 bg-white px-3 py-2 disabled:opacity-60";
const primary = "self-start rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-50";

function buildStages(
  slideCount: number | null,
  readStatus: DeckAnalysisStage["status"],
  metricsStatus: DeckAnalysisStage["status"],
  aiStatus: DeckAnalysisStage["status"],
): DeckAnalysisStage[] {
  return [
    {
      id: "read",
      label: slideCount !== null ? `Membaca ${slideCount} slide` : "Membaca slide",
      status: readStatus,
    },
    {
      id: "metrics",
      label: "Menghitung kepadatan teks dan ukuran huruf",
      status: metricsStatus,
    },
    {
      id: "ai",
      label: "Mengecek kesesuaian tema dan struktur deck",
      status: aiStatus,
    },
  ];
}

export function PracticeFlow({ eventTypes, roles, themes, referenceHeight }: Props) {
  const [step, setStep] = useState<Step>("form");
  const [eventType, setEventType] = useState("");
  const [role, setRole] = useState("");
  const [theme, setTheme] = useState("");
  const [minutes, setMinutes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [deck, setDeck] = useState<ExtractedDeck | null>(null);
  const [metrics, setMetrics] = useState<SlideMetric[]>([]);
  const [relevance, setRelevance] = useState<Relevance | null>(null);
  const [relevanceReason, setRelevanceReason] = useState<string | null>(null);
  const [structureItems, setStructureItems] = useState<StructureItem[]>([]);
  const [slideCount, setSlideCount] = useState<number | null>(null);
  const [stages, setStages] = useState<DeckAnalysisStage[]>(() =>
    buildStages(null, "processing", "pending", "pending"),
  );
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [uploadedRecordingId, setUploadedRecordingId] = useState<string | null>(null);
  const [analysisIdempotencyKey, setAnalysisIdempotencyKey] = useState<string | null>(null);
  const [analysisReady, setAnalysisReady] = useState(false);
  const [qaTargetCount, setQaTargetCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allowed = eventTypes.find((item) => item.id === eventType)?.allowed_roles ?? [];
  const duration = Number(minutes);
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= 15;
  const ready = eventType && role && theme && durationValid && file;

  function chooseEventType(id: string) {
    setEventType(id);
    const choices = eventTypes.find((item) => item.id === id)?.allowed_roles ?? [];
    setRole(choices.length === 1 ? choices[0] : "");
  }

  async function runDeckAnalysis() {
    if (!ready || !file) return;
    setBusy(true);
    setError(null);
    setStep("analyzing_deck");
    setSlideCount(null);
    setStages(buildStages(null, "processing", "pending", "pending"));

    let activeStage: "read" | "metrics" | "ai" = "read";
    let detectedCount: number | null = null;

    try {
      // PDF diperiksa dulu di browser agar file yang salah tidak memakai kuota sesi.
      const extracted = await extractDeck(file, referenceHeight);
      detectedCount = extracted.slides.length;
      setSlideCount(detectedCount);
      setStages(buildStages(detectedCount, "completed", "processing", "pending"));
      activeStage = "metrics";

      let id = sessionId;
      if (!id) {
        const session = await postJson<{ id: string }>("/api/v1/sessions", {
          event_type_id: eventType,
          role_id: role,
          theme_id: theme,
          target_duration_sec: duration * 60,
        });
        id = session.id;
        setSessionId(id);
      }

      setStages(buildStages(detectedCount, "completed", "completed", "processing"));
      activeStage = "ai";

      const review = await postJson<DeckReviewResponse>(`/api/v1/sessions/${id}/deck`, {
        file_hash: extracted.fileHash,
        slide_count: extracted.slides.length,
        slides: extracted.slides,
      });

      setStages(buildStages(detectedCount, "completed", "completed", "completed"));
      setDeck(extracted);
      setMetrics(review.slides);
      setRelevance(review.relevance ?? null);
      setRelevanceReason(review.relevance_reason ?? null);
      setStructureItems(review.structure_items ?? []);
      setStep("review");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Terjadi kesalahan.";
      setError(message);
      if (activeStage === "read") {
        setStages(buildStages(detectedCount, "failed", "pending", "pending"));
      } else if (activeStage === "metrics") {
        setStages(buildStages(detectedCount, "completed", "failed", "pending"));
      } else {
        setStages(buildStages(detectedCount, "completed", "completed", "failed"));
      }
    }
    setBusy(false);
  }

  function checkDeck(event: FormEvent) {
    event.preventDefault();
    void runDeckAnalysis();
  }

  async function handleContinueFromReview() {
    if (busy) return;
    if (relevance === "tidak" && sessionId) {
      setBusy(true);
      setError(null);
      try {
        await postJson(`/api/v1/sessions/${sessionId}/deck/override`, {});
        setStep("mic");
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Tidak bisa melanjutkan dengan deck ini. Coba ganti deck.",
        );
      }
      setBusy(false);
      return;
    }
    setError(null);
    setStep("mic");
  }

  async function analyzePresentation(recId: string, result: Recording, idemKey: string) {
    setBusy(true);
    setError(null);
    setStep("analyzing_presentation");
    try {
      const response = await fetch(`/api/v1/sessions/${sessionId}/presentation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idemKey,
        },
        body: JSON.stringify({
          recording_id: recId,
          slide_events: result.slideEvents,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data?.error?.message ?? "Analisis presentasi gagal diproses. Coba lagi.",
        );
      }
      setQaTargetCount(typeof data?.target_count === "number" ? data.target_count : null);
      setAnalysisReady(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Analisis presentasi gagal.");
    }
    setBusy(false);
  }

  async function upload(result: Recording) {
    setBusy(true);
    setError(null);
    try {
      const target = await postJson<{ recording_id: string; path: string; token: string }>(
        `/api/v1/sessions/${sessionId}/recordings`,
        {
          kind: "presentation",
          mime_type: result.mime,
          size_bytes: result.blob.size,
          duration_ms: result.durationMs,
        },
      );
      const { error: uploadError } = await createClient()
        .storage.from("audio")
        .uploadToSignedUrl(target.path, target.token, result.blob, { contentType: result.mime });
      if (uploadError) throw new Error("Unggah rekaman gagal. Coba lagi.");

      const nextKey = analysisIdempotencyKey ?? crypto.randomUUID();
      setUploadedRecordingId(target.recording_id);
      setAnalysisIdempotencyKey(nextKey);
      await analyzePresentation(target.recording_id, result, nextKey);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unggah rekaman gagal.");
      setBusy(false);
    }
  }

  function finishPresentation(result: Recording) {
    setRecording(result);
    setStream(null);
    setStep("upload");
    void upload(result);
  }

  const locked = sessionId !== null;

  return (
    <div className="flex flex-col gap-5">
      {step === "form" && (
        <form onSubmit={checkDeck} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            Jenis acara
            <select className={field} value={eventType} disabled={locked} onChange={(e) => chooseEventType(e.target.value)} required>
              <option value="">Pilih jenis acara</option>
              {eventTypes.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Role penguji
            <select className={field} value={role} disabled={locked || !eventType} onChange={(e) => setRole(e.target.value)} required>
              <option value="">{eventType ? "Pilih role" : "Pilih jenis acara dulu"}</option>
              {roles.filter((item) => allowed.includes(item.id)).map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Tema
            <select className={field} value={theme} disabled={locked} onChange={(e) => setTheme(e.target.value)} required>
              <option value="">Pilih tema</option>
              {themes.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Durasi latihan (menit, 1–15)
            <input className={field} type="number" inputMode="numeric" min={1} max={15} step={1} value={minutes} disabled={locked} onChange={(e) => setMinutes(e.target.value)} required />
          </label>
          <label className="flex flex-col gap-1">
            Deck (PDF, maksimal 20 MB dan 40 slide)
            <input className={field} type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
          </label>
          <p className="text-sm text-neutral-600">Jangan unggah materi rahasia atau data pribadi.</p>
          <button type="submit" className={primary} disabled={!ready || busy}>
            {busy ? "Memeriksa deck..." : "Periksa deck"}
          </button>
        </form>
      )}

      {step === "analyzing_deck" && (
        <DeckAnalysisLoading
          slideCount={slideCount}
          stages={stages}
          error={error}
          onRetry={() => void runDeckAnalysis()}
          onBack={() => {
            setError(null);
            setStep("form");
          }}
        />
      )}

      {step === "review" && deck && (
        <DeckReviewView
          slides={metrics}
          relevance={relevance}
          relevanceReason={relevanceReason}
          structureItems={structureItems}
          busy={busy}
          error={error}
          onReplaceDeck={() => {
            setError(null);
            setStep("form");
          }}
          onContinue={() => void handleContinueFromReview()}
        />
      )}

      {step === "mic" && (
        <div className="flex justify-center py-4">
          <MicTest
            sessionMeta={{
              durationMinutes: duration,
              roleLabel: roles.find((r) => r.id === role)?.label ?? role,
              slideCount: deck?.slides.length ?? metrics.length,
            }}
            onReady={(readyStream) => {
              setStream(readyStream);
              setStep("present");
            }}
          />
        </div>
      )}

      {step === "present" && deck && stream && (
        <Presenter pdf={deck.pdf} targetSec={duration * 60} stream={stream} onFinish={finishPresentation} />
      )}

      {step === "upload" && (
        <UploadView
          busy={busy}
          error={error}
          onRetry={() => {
            if (recording) void upload(recording);
          }}
        />
      )}

      {step === "analyzing_presentation" && (
        <div className="flex justify-center py-4">
          <AnalyzingView
            busy={busy}
            error={error}
            ready={analysisReady}
            durationMs={recording?.durationMs ?? null}
            targetMs={duration * 60 * 1000}
            wpm={null}
            roleLabel={roles.find((r) => r.id === role)?.label ?? role}
            questionCount={qaTargetCount}
            recoveryHint="Rekamanmu sudah tersimpan di server. Coba lagi beberapa saat."
            onRetry={() => {
              if (uploadedRecordingId && recording && analysisIdempotencyKey) {
                void analyzePresentation(uploadedRecordingId, recording, analysisIdempotencyKey);
              } else if (recording) {
                void upload(recording);
              }
            }}
            onStartQa={() => setStep("done")}
          />
        </div>
      )}

      {step === "done" && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-medium">Siap masuk ke sesi tanya jawab</h2>
          <p>Halaman tanya jawab lisan akan dilanjutkan pada tahap integrasi berikutnya.</p>
        </section>
      )}

      {error && step !== "analyzing_deck" && step !== "review" && step !== "upload" && step !== "analyzing_presentation" && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
