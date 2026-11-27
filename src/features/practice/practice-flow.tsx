"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { AnalyzingView } from "@/components/analyzing-view";
import { DeckReviewView } from "@/components/deck-review-view";
import { NewPracticeForm } from "@/components/practice/new-practice-form";
import { UploadView } from "@/components/upload-view";
import type { PreviousAdvice } from "@/components/types";
import { extractDeck, type ExtractedDeck } from "@/features/deck/extract";
import { ApiError, postJson } from "@/features/practice/api";
import { MicTest } from "@/features/recording/mic-test";
import { Presenter, type Recording, type SlideEvent } from "@/features/recording/presenter";
import type { SlideMetric } from "@/lib/analysis/deck-metrics";
import { createClient } from "@/lib/supabase/browser";

type Option = { id: string; label: string };

/** Latihan yang diulang: pengaturannya terkunci, hanya deck yang dipilih lagi. */
export type RepeatSource = {
  practiceId: string;
  name: string;
  eventTypeId: string;
  roleId: string;
  themeId: string;
  minutes: number;
  previous: PreviousAdvice | null;
};

type Props = {
  eventTypes: (Option & { allowed_roles: string[] })[];
  roles: Option[];
  themes: Option[];
  referenceHeight: number;
  repeat?: RepeatSource;
};

function Focus({ previous }: { previous: PreviousAdvice }) {
  return (
    <section aria-label="Saran dari percobaan sebelumnya" className="rounded-lg border border-neutral-300 p-3">
      <p className="font-medium">
        Fokus latihan kali ini (percobaan {previous.attempt_number}, skor {Math.round(previous.total_score)})
      </p>
      {previous.items.length > 0 ? (
        <ol className="list-decimal pl-5 text-sm">
          {previous.items.map((item) => (
            <li key={item.label}>
              <strong>{item.label}.</strong> {item.advice}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm">Tidak ada saran khusus pada percobaan itu.</p>
      )}
    </section>
  );
}

type Step = "form" | "review" | "mic" | "present" | "upload" | "analyze";

type DeckReview = {
  status: "done" | "failed";
  relevance: "sesuai" | "sebagian" | "tidak" | null;
  relevance_reason: string | null;
  slides: SlideMetric[];
  structure_items: { id: string; label: string; pass: boolean; slide_no: number | null; note: string }[];
};

// Dibuat oleh scripts/buat-deck-contoh.mjs.
const SAMPLE_DECK = "contoh-deck.pdf";

export function PracticeFlow({ eventTypes, roles, themes, referenceHeight, repeat }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("form");
  const [eventType, setEventType] = useState(repeat?.eventTypeId ?? "");
  const [role, setRole] = useState(repeat?.roleId ?? "");
  const [theme, setTheme] = useState(repeat?.themeId ?? "");
  const [minutes, setMinutes] = useState(repeat ? String(repeat.minutes) : "");
  const [file, setFile] = useState<File | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [deck, setDeck] = useState<ExtractedDeck | null>(null);
  const [review, setReview] = useState<DeckReview | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [uploaded, setUploaded] = useState<{ id: string; events: SlideEvent[]; key: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const deckRequest = useRef<{ hash: string; key: string } | null>(null);

  const duration = Number(minutes);
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= 15;
  const ready = eventType && role && theme && durationValid && file;

  const fail = (cause: unknown, fallback = "Terjadi kesalahan.") =>
    setError(cause instanceof ApiError ? cause : new ApiError(cause instanceof Error ? cause.message : fallback));

  function chooseEventType(id: string) {
    setEventType(id);
    const choices = eventTypes.find((item) => item.id === id)?.allowed_roles ?? [];
    setRole(choices.length === 1 ? choices[0] : "");
  }

  async function loadSampleDeck() {
    setError(null);
    try {
      const response = await fetch(`/${SAMPLE_DECK}`);
      if (!response.ok) throw new ApiError("Deck contoh tidak bisa dimuat.");
      setFile(new File([await response.blob()], SAMPLE_DECK, { type: "application/pdf" }));
    } catch (cause) {
      fail(cause, "Deck contoh tidak bisa dimuat.");
    }
  }

  async function checkDeck() {
    if (!ready) return;
    setBusy(true);
    setError(null);
    try {
      // PDF diperiksa dulu di browser agar file yang salah tidak memakai kuota sesi.
      const extracted = await extractDeck(file, referenceHeight);
      let id = sessionId;
      if (!id) {
        const session = await postJson<{ id: string }>(
          "/api/v1/sessions",
          repeat
            ? { repeat_of: repeat.practiceId }
            : { event_type_id: eventType, role_id: role, theme_id: theme, target_duration_sec: duration * 60 },
        );
        id = session.id;
        setSessionId(id);
      }
      if (deckRequest.current?.hash !== extracted.fileHash) {
        deckRequest.current = { hash: extracted.fileHash, key: crypto.randomUUID() };
      }
      const result = await postJson<DeckReview>(
        `/api/v1/sessions/${id}/deck`,
        { file_hash: extracted.fileHash, slide_count: extracted.slides.length, slides: extracted.slides },
        deckRequest.current.key,
      );
      // Pemeriksaan berikutnya (termasuk setelah AI gagal) dihitung sebagai permintaan baru.
      deckRequest.current = null;
      setDeck(extracted);
      setReview(result);
      setStep("review");
    } catch (cause) {
      fail(cause);
    }
    setBusy(false);
  }

  async function continueFromReview() {
    setError(null);
    if (review?.relevance === "tidak") {
      setBusy(true);
      try {
        await postJson(`/api/v1/sessions/${sessionId}/deck/override`, {});
      } catch (cause) {
        fail(cause);
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    setStep("mic");
  }

  async function analyze(target: { id: string; events: SlideEvent[]; key: string }) {
    setStep("analyze");
    setBusy(true);
    setError(null);
    try {
      await postJson(
        `/api/v1/sessions/${sessionId}/presentation`,
        { recording_id: target.id, slide_events: target.events },
        target.key,
      );
      // Tanya jawab dan laporan ada di halaman sesi; tetap "sibuk" sampai berpindah.
      router.push(`/sesi/${sessionId}`);
      return;
    } catch (cause) {
      fail(cause);
    }
    setBusy(false);
  }

  async function upload(result: Recording) {
    setBusy(true);
    setError(null);
    try {
      const target = await postJson<{ recording_id: string; path: string; token: string }>(
        `/api/v1/sessions/${sessionId}/recordings`,
        { kind: "presentation", mime_type: result.mime, size_bytes: result.blob.size, duration_ms: result.durationMs },
      );
      const { error: uploadError } = await createClient()
        .storage.from("audio")
        .uploadToSignedUrl(target.path, target.token, result.blob, { contentType: result.mime });
      if (uploadError) throw new ApiError("Unggah rekaman gagal. Coba lagi.");

      const next = { id: target.recording_id, events: result.slideEvents, key: crypto.randomUUID() };
      setUploaded(next);
      await analyze(next);
      return;
    } catch (cause) {
      fail(cause, "Unggah rekaman gagal.");
    }
    setBusy(false);
  }

  function finishPresentation(result: Recording) {
    setStream(null);
    if (result.durationMs < 1000) {
      setError(new ApiError("Rekaman terlalu singkat. Rekam ulang."));
      setStep("mic");
      return;
    }
    setRecording(result);
    setStep("upload");
    void upload(result);
  }

  function recordAgain() {
    setError(null);
    setUploaded(null);
    setStep("mic");
  }

  const locked = sessionId !== null || repeat !== undefined;

  return (
    <div className="flex flex-col gap-5 break-words">
      {repeat &&(step === "form" || step === "mic") && (
        <>
          <p>
            Mengulang <strong>{repeat.name}</strong>. Pengaturannya sama; unggah deck (boleh yang sudah diperbaiki).{" "}
            <Link href="/latihan" className="underline">Buat latihan baru</Link> bila ingin pengaturan lain.
          </p>
          {repeat.previous && <Focus previous={repeat.previous} />}
        </>
      )}

      {step === "form" && (
        <NewPracticeForm
          eventTypes={eventTypes}
          roles={roles}
          themes={themes}
          values={{ eventType, role, theme, minutes, file, rubric: "" }}
          locked={locked}
          busy={busy}
          onChange={(patch) => {
            if (patch.eventType !== undefined) chooseEventType(patch.eventType);
            if (patch.role !== undefined) setRole(patch.role);
            if (patch.theme !== undefined) setTheme(patch.theme);
            if (patch.minutes !== undefined) setMinutes(patch.minutes);
            if (patch.file !== undefined) setFile(patch.file);
          }}
          onSubmit={() => void checkDeck()}
          sampleHref={`/${SAMPLE_DECK}`}
          onUseSample={() => void loadSampleDeck()}
        />
      )}

      {step === "review" && review && (
        <DeckReviewView
          slides={review.slides}
          relevance={review.relevance}
          relevanceReason={review.relevance_reason}
          structureItems={review.structure_items}
          busy={busy}
          error={error?.message ?? null}
          onReplaceDeck={() => { setError(null); setStep("form"); }}
          onContinue={() => void continueFromReview()}
        />
      )}

      {step === "mic" && (
        <MicTest onReady={(value) => { setError(null); setStream(value); setStep("present"); }} />
      )}
      {step === "present" && deck && stream && (
        <Presenter pdf={deck.pdf} targetSec={duration * 60} stream={stream} onFinish={finishPresentation} />
      )}
      {step === "upload" && (
        <UploadView busy={busy} error={error?.message ?? null} onRetry={() => recording && void upload(recording)} />
      )}
      {step === "analyze" && (
        <AnalyzingView
          busy={busy}
          error={error?.message ?? null}
          canRetry={uploaded !== null && error?.code !== "AUDIO_MISSING"}
          onRetry={() => uploaded && void analyze(uploaded)}
          onRecordAgain={recordAgain}
        />
      )}
      {error && !["review", "upload", "analyze"].includes(step) && (
        <p role="alert" className="rounded-2xl bg-red-50 p-4 text-red-800">{error.message}</p>
      )}
    </div>
  );
}
