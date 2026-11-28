"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useConfirm, useRegisterLeaveGuard } from "@/components/confirm/confirm-provider";
import { QaSkeleton } from "@/components/loading";
import { QaView } from "@/components/qa-view";
import { StatusView } from "@/components/status-view";
import { useToast } from "@/components/toast";
import type { QaPhase } from "@/components/types";
import { ApiError, formatErrorToast, getJson, postJson, toApiError } from "@/features/practice/api";
import { speak, stopSpeaking } from "@/features/qa/speech";
import { canRecord, pickMimeType, type AudioMime } from "@/features/recording/media";
import { ANSWER_MAX_MS, ANSWER_WARNING_MS } from "@/lib/limits";
import type { QaState } from "@/lib/qa";
import { createClient } from "@/lib/supabase/browser";

type Pending = { turnId: string; recordingId: string; delayMs: number; key: string };
type UnsentAnswer = { turnId: string; blob: Blob; mime: AudioMime; durationMs: number; delayMs: number };

export function QaSession({
  sessionId,
  roleLabel,
  onFinished,
}: {
  sessionId: string;
  roleLabel?: string;
  onFinished: () => void;
}) {
  const confirm = useConfirm();
  const toast = useToast();
  const [qa, setQa] = useState<QaState | null>(null);
  const [phase, setPhase] = useState<QaPhase>("speaking");
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [unsentAnswer, setUnsentAnswer] = useState<UnsentAnswer | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const readyAt = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const loadingToastId = useRef<string | null>(null);
  const actionLockRef = useRef(false);
  const loadingRef = useRef(false);
  const base = `/api/v1/sessions/${sessionId}`;
  const turn = qa?.current_turn ?? null;

  const hasPendingTurnAnswer =
    turn !== null &&
    (unsentAnswer?.turnId === turn.id ||
      pending?.turnId === turn.id ||
      Boolean(turn.pending_recording_id));

  const qaLeaveGuard = useMemo(() => {
    if (phase === "recording") {
      return {
        title: "Tinggalkan sesi tanya jawab?",
        description: "Rekaman jawaban yang sedang berlangsung akan dibatalkan jika kamu meninggalkan halaman ini.",
        confirmLabel: "Tinggalkan halaman",
        cancelLabel: "Tetap di sini",
        tone: "danger" as const,
      };
    }
    if (phase === "thinking" || unsentAnswer !== null) {
      return {
        title: "Tinggalkan sesi tanya jawab?",
        description: "Jawaban terakhirmu belum selesai dikirim ke penguji dan akan hilang jika kamu keluar sekarang.",
        confirmLabel: "Tinggalkan halaman",
        cancelLabel: "Tetap di sini",
        tone: "danger" as const,
      };
    }
    return null;
  }, [phase, unsentAnswer]);
  useRegisterLeaveGuard(qaLeaveGuard);

  useEffect(() => {
    if (!qaLeaveGuard) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [qaLeaveGuard]);

  const apply = useCallback(
    (state: QaState) => {
      setQa(state);
      setError(null);
      if (state.session_status !== "qa_in_progress") onFinished();
    },
    [onFinished],
  );

  const load = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setError(null);
    try {
      apply(await getJson<QaState>(`${base}/qa`));
    } catch (cause) {
      const apiError = toApiError(cause);
      setError(apiError);
      toast.error(formatErrorToast("Gagal memuat tanya jawab.", apiError).title, {
        id: "qa-load",
        dedupeKey: `qa-load-error-${sessionId}`,
      });
    } finally {
      loadingRef.current = false;
    }
  }, [apply, base, sessionId, toast]);

  useEffect(() => {
    let active = true;
    getJson<QaState>(`${base}/qa`).then(
      (state) => active && apply(state),
      (cause) => {
        if (!active) return;
        const apiError = toApiError(cause);
        setError(apiError);
        toast.error(formatErrorToast("Gagal memuat tanya jawab.", apiError).title, {
          id: "qa-load",
          dedupeKey: `qa-load-error-${sessionId}`,
        });
      },
    );
    return () => {
      active = false;
    };
  }, [apply, base, sessionId, toast]);

  const read = useCallback(async (text: string) => {
    readyAt.current = null;
    setPhase("speaking");
    await speak(text);
    readyAt.current ??= performance.now();
    setPhase((current) => (current === "speaking" ? "ready" : current));
  }, []);

  // Bacakan setiap pertanyaan baru sekali.
  const turnId = turn?.id;
  const questionText = turn?.question_text;
  useEffect(() => {
    if (!turnId || !questionText) return;
    const start = setTimeout(() => void read(questionText), 0);
    return () => {
      clearTimeout(start);
      stopSpeaking();
    };
  }, [turnId, questionText, read]);

  // Matikan mikrofon, timer, dan toast loading saat meninggalkan halaman.
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      if (recorder.current?.state === "recording") {
        recorder.current.onstop = null;
        recorder.current.stop();
      }
      stream.current?.getTracks().forEach((track) => track.stop());
      if (loadingToastId.current) toast.dismiss(loadingToastId.current);
    },
    [toast],
  );

  async function submit(target: Pending, fromSend = false) {
    if (!fromSend) {
      if (actionLockRef.current) return;
      actionLockRef.current = true;
      setBusy(true);
    }
    setPhase("thinking");
    setError(null);
    setPending(target);
    loadingToastId.current = "qa-answer";
    toast.info("Mengirim dan menilai jawaban...", {
      id: "qa-answer",
      description: "Penguji sedang memproses jawabanmu.",
      duration: null,
      dismissible: false,
    });
    try {
      const state = await postJson<QaState>(
        `${base}/qa/turns/${target.turnId}/answer`,
        { recording_id: target.recordingId, pre_record_delay_ms: target.delayMs },
        target.key,
      );
      loadingToastId.current = null;
      setPending(null);
      apply(state);
      if (state.session_status === "qa_in_progress") {
        toast.success("Jawaban terkirim.", {
          id: "qa-answer",
          description: "Pertanyaan berikutnya siap dijawab.",
          duration: 3500,
          dismissible: true,
          dedupeKey: `jawaban-${target.turnId}`,
        });
      } else {
        toast.success("Tanya jawab selesai.", {
          id: "qa-answer",
          description: "Semua jawaban telah diterima. Laporan sedang disiapkan.",
          duration: 5000,
          dismissible: true,
          dedupeKey: `qa-selesai-${sessionId}`,
        });
      }
    } catch (cause) {
      loadingToastId.current = null;
      const failure = toApiError(cause);
      setError(failure);
      toast.error(formatErrorToast("Gagal mengirim jawaban.", failure).title, {
        id: "qa-answer",
        dismissible: true,
      });
      // Rekaman yang tidak terpakai tidak bisa dikirim ulang.
      if (failure.code === "AUDIO_MISSING" || failure.code === "VALIDATION_ERROR") setPending(null);
      setPhase("ready");
    } finally {
      actionLockRef.current = false;
      setBusy(false);
    }
  }

  async function send(id: string, blob: Blob, mime: AudioMime, durationMs: number, delayMs: number) {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setBusy(true);
    setPhase("thinking");
    // Simpan rekaman lokal terlebih dahulu agar jika unggah gagal, pengguna bisa kirim ulang tanpa merekam lagi.
    setUnsentAnswer({ turnId: id, blob, mime, durationMs, delayMs });
    loadingToastId.current = "qa-answer";
    toast.info("Mengunggah jawaban...", {
      id: "qa-answer",
      description: "Mengirim rekaman jawabanmu ke server.",
      duration: null,
      dismissible: false,
    });
    try {
      const target = await postJson<{ recording_id: string; path: string; token: string }>(`${base}/recordings`, {
        kind: "answer",
        qa_turn_id: id,
        mime_type: mime,
        size_bytes: blob.size,
        duration_ms: durationMs,
      });
      const upload = await createClient()
        .storage.from("audio")
        .uploadToSignedUrl(target.path, target.token, blob, { contentType: mime });
      if (upload.error) {
        throw new ApiError("Unggah jawaban gagal. Tekan Kirim ulang jawaban terakhir atau rekam ulang.");
      }
      setUnsentAnswer(null);
      await submit({ turnId: id, recordingId: target.recording_id, delayMs, key: crypto.randomUUID() }, true);
    } catch (cause) {
      loadingToastId.current = null;
      const apiError = toApiError(
        cause,
        "Unggah jawaban gagal. Tekan Kirim ulang jawaban terakhir untuk mencoba lagi.",
      );
      setError(apiError);
      toast.error(formatErrorToast("Unggah jawaban gagal.", apiError).title, {
        id: "qa-answer",
        dismissible: true,
      });
      setPhase("ready");
      actionLockRef.current = false;
      setBusy(false);
    }
  }

  async function startAnswer() {
    if (!turn || actionLockRef.current || (phase !== "ready" && phase !== "speaking")) return;
    actionLockRef.current = true;
    setBusy(true);
    try {
      if (hasPendingTurnAnswer) {
        const confirmed = await confirm({
          title: "Rekam ulang jawaban ini?",
          description:
            "Rekaman jawabanmu sebelumnya belum dikirim ke penguji dan akan diganti jika kamu merekam ulang.",
          confirmLabel: "Rekam ulang",
          cancelLabel: "Kembali",
          tone: "danger",
        });
        if (!confirmed) {
          actionLockRef.current = false;
          setBusy(false);
          return;
        }
      }
      stopSpeaking();
      setError(null);
      const delayMs = readyAt.current ? Math.min(Math.round(performance.now() - readyAt.current), 600_000) : 0;
      const mime = pickMimeType();
      if (!canRecord() || !mime) {
        setError(new ApiError("Browser ini tidak mendukung perekaman."));
        toast.error("Browser ini tidak mendukung perekaman.", {
          id: "qa-mic",
          description: "Gunakan Chrome, Edge, atau Safari versi terbaru.",
          dedupeKey: "qa-mic-unsupported",
        });
        actionLockRef.current = false;
        setBusy(false);
        return;
      }
      try {
        stream.current ??= await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        setError(new ApiError("Izin mikrofon ditolak. Izinkan akses mikrofon lalu coba lagi."));
        toast.error("Izin mikrofon ditolak.", {
          id: "qa-mic",
          description: "Izinkan akses mikrofon di browser lalu coba lagi.",
          dedupeKey: "qa-mic-denied",
        });
        actionLockRef.current = false;
        setBusy(false);
        return;
      }

      const chunks: Blob[] = [];
      const instance = new MediaRecorder(stream.current, { mimeType: mime.full, audioBitsPerSecond: 32_000 });
      const started = performance.now();
      const id = turn.id;
      instance.ondataavailable = (event) => chunks.push(event.data);
      instance.onerror = () => {
        if (timer.current) clearInterval(timer.current);
        setError(new ApiError("Perekaman jawaban gagal. Coba lagi."));
        toast.error("Perekaman jawaban gagal.", {
          id: "qa-answer",
          description: "Terjadi gangguan pada perangkat mikrofon. Silakan rekam ulang.",
          dedupeKey: "qa-rec-error",
        });
        setPhase("ready");
      };
      instance.onstop = () => {
        if (timer.current) clearInterval(timer.current);
        // Henti otomatis bisa melewati batas beberapa ratus milidetik.
        const durationMs = Math.min(Math.round(performance.now() - started), ANSWER_MAX_MS);
        if (durationMs < 1000) {
          setError(new ApiError("Jawaban terlalu singkat. Coba lagi."));
          toast.warning("Jawaban terlalu singkat.", {
            id: "qa-answer",
            description: "Rekam jawaban minimal 1 detik.",
            dedupeKey: "qa-answer-short",
          });
          setPhase("ready");
          return;
        }
        void send(id, new Blob(chunks, { type: mime.base }), mime.base, durationMs, delayMs);
      };
      recorder.current = instance;
      instance.start(1000);
      setElapsed(0);
      setPhase("recording");
      timer.current = setInterval(() => {
        const ms = performance.now() - started;
        setElapsed(ms);
        if (ms >= ANSWER_MAX_MS && instance.state === "recording") instance.stop();
      }, 250);
    } catch {
      setError(new ApiError("Gagal memulai perekaman jawaban. Coba lagi."));
      toast.error("Gagal memulai perekaman.", {
        id: "qa-answer",
        description: "Periksa akses mikrofon lalu coba lagi.",
        dedupeKey: "qa-rec-start-error",
      });
      setPhase("ready");
    } finally {
      actionLockRef.current = false;
      setBusy(false);
    }
  }

  async function end() {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setBusy(true);
    try {
      const ok = await confirm({
        title: "Akhiri tanya jawab?",
        description:
          "Pertanyaan yang tersisa akan dilewati dan skor dihitung dari jawaban yang sudah ada. Tindakan ini tidak bisa dibatalkan.",
        confirmLabel: "Akhiri tanya jawab",
        cancelLabel: "Lanjut menjawab",
      });
      if (!ok) return;
      stopSpeaking();
      apply(await postJson<QaState>(`${base}/qa/end`, {}));
      toast.info("Tanya jawab diakhiri. Laporan sedang disiapkan.", {
        id: "qa-end",
        duration: 5000,
        dedupeKey: `qa-end-${sessionId}`,
      });
    } catch (cause) {
      const apiError = toApiError(cause);
      setError(apiError);
      toast.error(formatErrorToast("Gagal mengakhiri tanya jawab.", apiError).title, {
        id: "qa-end",
        dedupeKey: `qa-end-error-${sessionId}`,
      });
    } finally {
      actionLockRef.current = false;
      setBusy(false);
    }
  }

  if (!qa || !turn) {
    return error ? (
      <StatusView message={error.message} tone="alert" action={{ label: "Muat ulang", onAction: () => void load() }} />
    ) : (
      <QaSkeleton />
    );
  }

  // Jawaban yang sudah direkam (belum terunggah) atau tersimpan di server bisa dikirim ulang tanpa merekam lagi.
  const retryUpload = unsentAnswer?.turnId === turn.id ? unsentAnswer : null;
  const retrySubmit =
    pending?.turnId === turn.id
      ? pending
      : turn.pending_recording_id
        ? { turnId: turn.id, recordingId: turn.pending_recording_id, delayMs: 0, key: null }
        : null;

  return (
    <QaView
      answeredCount={qa.answered_count}
      targetCount={qa.target_count}
      questionText={turn.question_text}
      isFollowup={turn.is_followup}
      phase={phase}
      busy={busy}
      elapsedMs={elapsed}
      maxMs={ANSWER_MAX_MS}
      warningMs={ANSWER_WARNING_MS}
      roleLabel={roleLabel}
      error={error?.message ?? null}
      canResend={retryUpload !== null || retrySubmit !== null}
      onResend={() => {
        if (retryUpload) {
          void send(
            retryUpload.turnId,
            retryUpload.blob,
            retryUpload.mime,
            retryUpload.durationMs,
            retryUpload.delayMs,
          );
          return;
        }
        if (retrySubmit) {
          void submit({ ...retrySubmit, key: retrySubmit.key ?? crypto.randomUUID() });
        }
      }}
      onReplay={() => void read(turn.question_text)}
      onStartAnswer={() => void startAnswer()}
      onStopAnswer={() => recorder.current?.stop()}
      onEnd={() => void end()}
    />
  );
}
