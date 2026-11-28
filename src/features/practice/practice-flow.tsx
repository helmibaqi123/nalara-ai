"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

import { AnalyzingView } from "@/components/analyzing-view";
import { useConfirm, useConfirmNavigation, useRegisterLeaveGuard } from "@/components/confirm/confirm-provider";
import { DeckReviewView } from "@/components/deck-review-view";
import { startNavigationProgress } from "@/components/loading";
import { PracticeStepsView } from "@/components/practice-steps-view";
import { RepeatNoticeView } from "@/components/repeat-notice-view";
import { SessionFormView } from "@/components/session-form-view";
import { useToast } from "@/components/toast";
import type { PreviousAdvice, SessionFormValues } from "@/components/types";
import { UploadView } from "@/components/upload-view";
import { extractDeck, type ExtractedDeck } from "@/features/deck/extract";
import { ApiError, formatErrorToast, getJson, postJson, toApiError } from "@/features/practice/api";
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

/**
 * Setelah analisis gagal, server hanya menerima ganti deck bila sesi dikembalikan ke "deck_checked"
 * (mis. suara rekaman tidak terbaca). Status lain, atau status yang tidak diketahui, membuat deck tetap terkunci.
 */
export function deckStaysLocked(sessionStatus: string | null): boolean {
  return sessionStatus !== "deck_checked";
}

/**
 * Isi dialog saat meninggalkan latihan. `started` = latihan sudah dibuat di server, jadi jatah sudah terpakai.
 * Saat analisis berjalan, server mungkin tetap menyelesaikannya, sehingga kalimatnya tidak memastikan.
 */
export function leaveDescription(started: boolean, analyzing: boolean): string {
  if (!started) return "Proses yang sedang berjalan tidak disimpan jika kamu keluar sekarang.";
  if (analyzing) return "Latihan ini bisa hilang beserta jatahnya.";
  return "Jatahmu yang sudah terpakai tidak kembali, dan latihan ini tidak bisa dilanjutkan.";
}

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
  const confirm = useConfirm();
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
  const [navigatingToSession, setNavigatingToSession] = useState(false);
  // Setelah presentasi dikirim untuk dianalisis, server tidak lagi menerima ganti deck atau konfirmasi deck
  // (lib/sessions.ts). Tanpa kunci ini pengguna bisa mundur ke langkah yang pasti ditolak dan tidak bisa maju lagi.
  const [deckLocked, setDeckLocked] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const busyRef = useRef(false);
  const dialogLockRef = useRef(false);
  const deckRequest = useRef<{ hash: string; key: string } | null>(null);
  const loadingToastId = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (loadingToastId.current) {
        toast.dismiss(loadingToastId.current);
      }
    },
    [toast],
  );

  const duration = Number(minutes);
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= 15;
  const ready = Boolean(eventType && role && theme && durationValid && file);

  const hasCheckedDeck = Boolean(deck && review);
  const hasUnsavedProgress =
    !navigatingToSession &&
    (busy || step === "present" || recording !== null || uploaded !== null || sessionId !== null || hasCheckedDeck);

  // Tanya jawab ada di halaman sesi dan bisa dilanjutkan; semua tahap di halaman ini tidak bisa.
  const practiceLeaveGuard = useMemo(() => {
    if (!hasUnsavedProgress) return null;
    const active = step === "present" || recording !== null || uploaded !== null || busy;
    return {
      title: active ? "Tinggalkan sesi latihan?" : "Tinggalkan persiapan latihan?",
      description: leaveDescription(sessionId !== null, busy && step === "analyze"),
      confirmLabel: "Tinggalkan halaman",
      cancelLabel: "Tetap di sini",
      tone: "danger" as const,
    };
  }, [busy, hasUnsavedProgress, recording, sessionId, step, uploaded]);
  useRegisterLeaveGuard(practiceLeaveGuard);
  const { hasActiveLeaveGuard, confirmLeave } = useConfirmNavigation();

  // Tautan "Buat latihan baru" juga meninggalkan latihan yang sedang berjalan, sama seperti menu navbar.
  function openNewPractice(event: MouseEvent<HTMLAnchorElement>) {
    // Klik dengan tombol pengubah membuka tab baru, sehingga halaman ini tidak ditinggalkan.
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    if (newTab || !hasActiveLeaveGuard()) return;
    event.preventDefault();
    void confirmLeave().then((ok) => {
      if (!ok) return;
      startNavigationProgress();
      router.push("/latihan");
    });
  }

  useEffect(() => {
    if (!hasUnsavedProgress) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedProgress]);

  const fail = (cause: unknown, fallback = "Terjadi kesalahan.") => {
    const apiError = toApiError(cause, fallback);
    setError(apiError);
    return apiError;
  };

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

  async function confirmReplaceCheckedDeck(): Promise<boolean> {
    if (!deck && !review) return true;
    if (dialogLockRef.current) return false;
    dialogLockRef.current = true;
    try {
      return await confirm({
        title: "Ganti deck PDF?",
        description:
          "Hasil pemeriksaan deck sebelumnya akan dihapus dan file baru perlu diperiksa ulang. Pengaturan sesi tetap dipertahankan.",
        confirmLabel: "Ganti deck",
        cancelLabel: "Pertahankan deck",
      });
    } finally {
      dialogLockRef.current = false;
    }
  }

  async function changeFile(nextFile: File | null) {
    if (busyRef.current) return;
    if (!nextFile) {
      if (!(await confirmReplaceCheckedDeck())) return;
      setError(null);
      setFile(null);
      setDeck(null);
      setReview(null);
      setFurthestStep(0);
      return;
    }

    if (!(await confirmReplaceCheckedDeck())) return;
    setError(null);
    setFile(nextFile);
    setDeck(null);
    setReview(null);
    setFurthestStep(0);
  }

  async function loadSampleDeck() {
    if (busyRef.current) return;
    if (!(await confirmReplaceCheckedDeck())) return;
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/${SAMPLE_DECK}`);
      if (!response.ok) throw new ApiError("Deck contoh tidak bisa dimuat.");
      setFile(new File([await response.blob()], SAMPLE_DECK, { type: "application/pdf" }));
      setDeck(null);
      setReview(null);
      setFurthestStep(0);
      toast.success("Deck contoh dipilih.", {
        id: "sample-deck",
        description: "File contoh-deck.pdf siap diperiksa.",
        duration: 3500,
        dedupeKey: "deck-contoh",
      });
    } catch (cause) {
      const apiError = fail(cause, "Deck contoh tidak bisa dimuat.");
      toast.error(formatErrorToast("Deck contoh tidak bisa dimuat.", apiError).title, {
        id: "sample-deck",
        dedupeKey: "deck-contoh-error",
      });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function checkDeck() {
    if (busyRef.current || !ready || !file) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    loadingToastId.current = "deck-check";
    toast.info("Memeriksa deck PDF...", {
      id: "deck-check",
      description: "Membaca slide dan menyiapkan pemeriksaan awal.",
      duration: null,
      dismissible: false,
    });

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
      loadingToastId.current = null;
      setDeck(extracted);
      setReview(result);
      setFurthestStep((prev) => Math.max(prev, 1));
      setStep("review");

      if (result.status === "failed") {
        toast.warning("Penilaian AI untuk deck belum tersedia.", {
          id: "deck-check",
          description: "Metrik keterbacaan slide tetap dianalisis dan kamu bisa lanjut latihan.",
          duration: 7000,
          dismissible: true,
        });
      } else if (result.relevance === "tidak") {
        toast.warning("Deck kurang sesuai dengan pilihanmu.", {
          id: "deck-check",
          description: result.relevance_reason ?? "Periksa hasil cek deck sebelum lanjut atau ganti deck.",
          duration: 7000,
          dismissible: true,
        });
      } else {
        toast.success("Pemeriksaan deck selesai.", {
          id: "deck-check",
          description:
            result.relevance === "sebagian"
              ? "Deck cukup sesuai. Cek ringkasan kesiapan slide."
              : "Deck siap digunakan untuk sesi latihan.",
          duration: 5000,
          dismissible: true,
        });
      }
    } catch (cause) {
      loadingToastId.current = null;
      const apiError = fail(cause);
      toast.error(formatErrorToast("Pemeriksaan deck gagal.", apiError).title, {
        id: "deck-check",
        dismissible: true,
      });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function continueFromReview() {
    if (busyRef.current) return;
    setError(null);
    if (review?.relevance === "tidak") {
      busyRef.current = true;
      setBusy(true);
      try {
        await postJson(`/api/v1/sessions/${sessionId}/deck/override`, {});
      } catch (cause) {
        const apiError = fail(cause);
        toast.error(formatErrorToast("Gagal melanjutkan ke tes mikrofon.", apiError).title, {
          id: "deck-override",
          dedupeKey: "deck-override-error",
        });
        busyRef.current = false;
        setBusy(false);
        return;
      }
      busyRef.current = false;
      setBusy(false);
    }
    setFurthestStep((prev) => Math.max(prev, 2));
    setStep("mic");
  }

  async function analyze(target: { id: string; events: SlideEvent[]; key: string }, fromUpload = false) {
    if (!fromUpload) {
      if (busyRef.current) return;
      busyRef.current = true;
    }
    setDeckLocked(true);
    setStep("analyze");
    setBusy(true);
    setError(null);
    loadingToastId.current = "practice-upload";
    toast.info("Menganalisis rekaman presentasi...", {
      id: "practice-upload",
      description: "Menyusun transkrip dan menyiapkan pertanyaan penguji.",
      duration: null,
      dismissible: false,
    });
    try {
      await postJson(
        `/api/v1/sessions/${sessionId}/presentation`,
        { recording_id: target.id, slide_events: target.events },
        target.key,
      );
      // Tanya jawab dan laporan ada di halaman sesi; tetap "sibuk" sampai berpindah.
      loadingToastId.current = null;
      toast.success("Analisis selesai. Saatnya tanya jawab.", {
        id: "practice-upload",
        description: "Rekaman berhasil diproses.",
        duration: 5000,
        dismissible: true,
      });
      setNavigatingToSession(true);
      startNavigationProgress();
      router.push(`/sesi/${sessionId}`);
      return;
    } catch (cause) {
      loadingToastId.current = null;
      const apiError = fail(cause);
      toast.error(formatErrorToast("Analisis presentasi gagal.", apiError).title, {
        id: "practice-upload",
        dismissible: true,
      });
      // Tanyakan ke server, jangan menebak dari jenis galatnya.
      const session = await getJson<{ status: string }>(`/api/v1/sessions/${sessionId}`).catch(() => null);
      setDeckLocked(deckStaysLocked(session?.status ?? null));
    }
    busyRef.current = false;
    setBusy(false);
  }

  async function upload(result: Recording) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    loadingToastId.current = "practice-upload";
    toast.info("Mengunggah rekaman presentasi...", {
      id: "practice-upload",
      description: "Mohon tunggu sampai unggahan ke server selesai.",
      duration: null,
      dismissible: false,
    });
    try {
      const target = await postJson<{ recording_id: string; path: string; token: string }>(
        `/api/v1/sessions/${sessionId}/recordings`,
        { kind: "presentation", mime_type: result.mime, size_bytes: result.blob.size, duration_ms: result.durationMs },
      );
      const { error: uploadError } = await createClient()
        .storage.from("audio")
        .uploadToSignedUrl(target.path, target.token, result.blob, { contentType: result.mime });
      if (uploadError) {
        const offline = typeof navigator !== "undefined" && navigator.onLine === false;
        throw new ApiError(
          offline
            ? "Koneksi terputus saat mengunggah rekaman. Periksa jaringan lalu coba unggah lagi."
            : "Unggah rekaman gagal. Tekan Coba unggah lagi tanpa perlu merekam ulang.",
        );
      }

      const next = { id: target.recording_id, events: result.slideEvents, key: crypto.randomUUID() };
      setUploaded(next);
      await analyze(next, true);
      return;
    } catch (cause) {
      loadingToastId.current = null;
      const apiError = fail(cause, "Unggah rekaman gagal.");
      toast.error(formatErrorToast("Unggah rekaman gagal.", apiError).title, {
        id: "practice-upload",
        dismissible: true,
      });
    }
    busyRef.current = false;
    setBusy(false);
  }

  function finishPresentation(result: Recording) {
    setStream(null);
    if (result.durationMs < 1000) {
      setError(new ApiError("Rekaman terlalu singkat. Rekam ulang."));
      toast.warning("Rekaman terlalu singkat.", {
        id: "practice-upload",
        description: "Rekaman presentasi minimal 1 detik. Silakan rekam ulang.",
        dedupeKey: "recording-too-short",
      });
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

  async function recordAgain() {
    if (busyRef.current || dialogLockRef.current) return;
    if (recording !== null || uploaded !== null) {
      dialogLockRef.current = true;
      let confirmed = false;
      try {
        confirmed = await confirm({
          title: "Rekam ulang presentasi?",
          description: "Rekaman presentasi yang sudah ada akan dihapus dan kamu harus memulai rekaman dari awal.",
          confirmLabel: "Ya, rekam ulang",
          cancelLabel: "Pertahankan rekaman",
          tone: "danger",
        });
      } finally {
        dialogLockRef.current = false;
      }
      if (!confirmed) return;
    }
    setError(null);
    setRecording(null);
    setUploaded(null);
    setStep("mic");
  }

  function selectStep(index: number) {
    if (busy) return;
    setError(null);

    if (step === "upload" || step === "analyze") {
      if (index === 2) void recordAgain();
      return;
    }
    if (deckLocked) return;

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
  // Saat unggah/analisis, atau setelah deck terkunci, hanya tes mikrofon yang bisa dibuka lagi.
  const minReachableStep = step === "upload" || step === "analyze" || deckLocked ? 2 : 0;

  return (
    <div className="flex flex-col gap-6 break-words">
      {step !== "present" && (
        <div className="flex flex-col gap-3">
          <PracticeStepsView
            current={currentStepIdx}
            reachable={reachableStep}
            minReachable={minReachableStep}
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

              {step === "mic" && !deckLocked && (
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

              {step === "mic" && deckLocked && (
                <p className="text-sm text-muted">Presentasi sudah pernah dikirim, jadi deck tidak bisa diganti lagi.</p>
              )}

              {(step === "upload" || step === "analyze") && !busy && (
                <button type="button" onClick={() => void recordAgain()} className={`${NAV_LINK} -ml-3`}>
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

      {repeat && (step === "form" || step === "mic") && (
        <RepeatNoticeView name={repeat.name} previous={repeat.previous} onNewPractice={openNewPractice} />
      )}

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
          onFileChange={(nextFile) => void changeFile(nextFile)}
          onSubmit={() => void checkDeck()}
          chargesQuota={sessionId === null}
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
          onRecordAgain={() => void recordAgain()}
        />
      )}
    </div>
  );
}
