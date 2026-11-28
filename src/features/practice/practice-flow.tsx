"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { AnalyzingView } from "@/components/analyzing-view";
import { DeckReviewView } from "@/components/deck-review-view";
import { PracticeStepsView } from "@/components/practice-steps-view";
import { RepeatNoticeView } from "@/components/repeat-notice-view";
import { SessionFormView } from "@/components/session-form-view";
import { useToast } from "@/components/toast";
import type { PreviousAdvice, SessionFormValues } from "@/components/types";
import { UploadView } from "@/components/upload-view";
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
  /** Ambang keterbacaan dari rubrik, untuk garis "ideal" di hasil cek deck. */
  readability: { maxWords: number; minFontPt: number };
  repeat?: RepeatSource;
};

type Step = "form" | "review" | "mic" | "present" | "upload" | "analyze";

const STEP_INDEX: Record<Step, number> = { form: 0, review: 1, mic: 2, present: 3, upload: 4, analyze: 4 };

type DeckReview = {
  status: "done" | "failed";
  relevance: "sesuai" | "sebagian" | "tidak" | null;
  relevance_reason: string | null;
  slides: SlideMetric[];
  structure_items: { id: string; label: string; pass: boolean; slide_no: number | null; note: string }[];
};

// Dibuat oleh scripts/buat-deck-contoh.mjs.
const SAMPLE_DECK = "contoh-deck.pdf";

const BackArrow = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
    <path d="M12.5 5 7.5 10l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ForwardArrow = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
    <path d="M7.5 5 12.5 10l-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NAV_LINK =
  "press inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-muted transition hover:bg-warm-border/45 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

export function PracticeFlow({ eventTypes, roles, themes, referenceHeight, readability, repeat }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState<Step>("form");
  const [furthestStep, setFurthestStep] = useState(0);
  const firstStep = useRef(true);

  // Setiap pindah langkah, mulai dari atas halaman (form panjang membuat langkah berikutnya terbuka di tengah).
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [step]);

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
  const ready = Boolean(eventType && role && theme && durationValid && file);

  const fail = (cause: unknown, fallback = "Terjadi kesalahan.") =>
    setError(cause instanceof ApiError ? cause : new ApiError(cause instanceof Error ? cause.message : fallback));

  function chooseEventType(id: string) {
    setEventType(id);
    const choices = eventTypes.find((item) => item.id === id)?.allowed_roles ?? [];
    setRole(choices.length === 1 ? choices[0] : "");
  }

  function changeField(field: keyof SessionFormValues, value: string) {
    if (field === "eventType") chooseEventType(value);
    else if (field === "role") setRole(value);
    else if (field === "theme") setTheme(value);
    else setMinutes(value);
  }

  function changeFile(nextFile: File | null) {
    setError(null);
    setFile(nextFile);
    setDeck(null);
    setReview(null);
    setFurthestStep(0);
  }

  async function loadSampleDeck() {
    setError(null);
    try {
      const response = await fetch(`/${SAMPLE_DECK}`);
      if (!response.ok) throw new ApiError("Deck contoh tidak bisa dimuat.");
      setFile(new File([await response.blob()], SAMPLE_DECK, { type: "application/pdf" }));
      setDeck(null);
      setReview(null);
      setFurthestStep(0);
      toast.success("Deck contoh dipilih.", { duration: 3500, dedupeKey: "deck-contoh" });
    } catch (cause) {
      fail(cause, "Deck contoh tidak bisa dimuat.");
    }
  }

  async function checkDeck() {
    if (!ready || !file) return;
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
      setFurthestStep((prev) => Math.max(prev, 1));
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
    setFurthestStep((prev) => Math.max(prev, 2));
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
      toast.success("Analisis selesai. Saatnya tanya jawab.", { duration: 5000 });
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

  function backToMicFromPresent() {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setError(null);
    setStep("mic");
  }

  function recordAgain() {
    setError(null);
    setRecording(null);
    setUploaded(null);
    setStep("mic");
  }

  function selectStep(index: number) {
    if (busy) return;
    setError(null);

    if (step === "upload" || step === "analyze") {
      if (index === 2) recordAgain();
      return;
    }

    if (index === 0) {
      setStep("form");
    } else if (index === 1 && deck && review) {
      setStep("review");
    } else if (index === 2 && deck && review && furthestStep >= 2) {
      void continueFromReview();
    }
  }

  const locked = sessionId !== null || repeat !== undefined;
  const labelOf = (list: Option[], id: string) => list.find((item) => item.id === id)?.label ?? id;
  const meta = [labelOf(eventTypes, eventType), labelOf(roles, role), labelOf(themes, theme), durationValid ? `${duration} menit` : null]
    .filter(Boolean)
    .join(" · ");
  const message = error?.message ?? null;

  const currentStepIdx = STEP_INDEX[step];
  const hasDeckCheck = Boolean(deck && review);
  const reachableStep = step === "upload" || step === "analyze" ? 2 : hasDeckCheck ? Math.min(2, furthestStep) : 0;

  return (
    <div className="flex flex-col gap-6 break-words">
      {step !== "present" && (
        <div className="flex flex-col gap-3">
          <PracticeStepsView
            current={currentStepIdx}
            reachable={reachableStep}
            onSelect={selectStep}
            disabled={busy}
          />

          {(step !== "form" || hasDeckCheck) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {step === "review" && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep("form");
                  }}
                  disabled={busy}
                  className={`${NAV_LINK} -ml-3 disabled:opacity-50`}
                >
                  <BackArrow />
                  <span>Kembali ke form</span>
                </button>
              )}

              {step === "mic" && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep("review");
                  }}
                  disabled={busy}
                  className={`${NAV_LINK} -ml-3 disabled:opacity-50`}
                >
                  <BackArrow />
                  <span>Kembali ke cek deck</span>
                </button>
              )}

              {(step === "upload" || step === "analyze") && !busy && (
                <button type="button" onClick={recordAgain} className={`${NAV_LINK} -ml-3`}>
                  <BackArrow />
                  <span>Kembali ke tes mikrofon</span>
                </button>
              )}

              {step === "form" && hasDeckCheck && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep("review");
                  }}
                  disabled={busy}
                  className="press ml-auto -mr-3 inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-navy transition hover:bg-navy-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
                >
                  <span>Kembali ke cek deck</span>
                  <ForwardArrow />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {repeat && (step === "form" || step === "mic") && <RepeatNoticeView name={repeat.name} previous={repeat.previous} />}

      {step === "form" && (
        <SessionFormView
          eventTypes={eventTypes}
          roles={roles}
          themes={themes}
          values={{ eventType, role, theme, minutes }}
          locked={locked}
          busy={busy}
          canSubmit={ready}
          error={message}
          fileName={file?.name ?? null}
          sampleHref={`/${SAMPLE_DECK}`}
          onUseSample={() => void loadSampleDeck()}
          onChange={changeField}
          onFileChange={changeFile}
          onSubmit={() => void checkDeck()}
        />
      )}

      {step === "review" && deck && review && (
        <DeckReviewView
          slides={review.slides}
          relevance={review.relevance}
          relevanceReason={review.relevance_reason}
          structureItems={review.structure_items}
          busy={busy}
          error={message}
          meta={meta}
          idealWords={readability.maxWords}
          idealFontPt={readability.minFontPt}
          onReplaceDeck={() => setStep("form")}
          onContinue={() => void continueFromReview()}
        />
      )}

      {step === "mic" && (
        <MicTest
          error={message}
          onReady={(next) => {
            setError(null);
            setStream(next);
            setFurthestStep((prev) => Math.max(prev, 3));
            setStep("present");
          }}
        />
      )}

      {step === "present" && deck && stream && (
        <Presenter
          pdf={deck.pdf}
          targetSec={duration * 60}
          stream={stream}
          onFinish={finishPresentation}
          onBack={backToMicFromPresent}
        />
      )}

      {step === "upload" && (
        <UploadView busy={busy} error={message} onRetry={() => recording && void upload(recording)} />
      )}

      {step === "analyze" && (
        <AnalyzingView
          busy={busy}
          error={message}
          canRetry={uploaded !== null && error?.code !== "AUDIO_MISSING"}
          onRetry={() => uploaded && void analyze(uploaded)}
          onRecordAgain={recordAgain}
        />
      )}
    </div>
  );
}
