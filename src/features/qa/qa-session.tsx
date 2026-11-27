"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useConfirm } from "@/components/confirm/confirm-provider";
import { QaView } from "@/components/qa-view";
import { StatusView } from "@/components/status-view";
import { useToast } from "@/components/toast";
import type { QaPhase } from "@/components/types";
import { ApiError, getJson, postJson, toApiError } from "@/features/practice/api";
import { speak, stopSpeaking } from "@/features/qa/speech";
import { canRecord, pickMimeType, type AudioMime } from "@/features/recording/media";
import { ANSWER_MAX_MS, ANSWER_WARNING_MS } from "@/lib/limits";
import type { QaState } from "@/lib/qa";
import { createClient } from "@/lib/supabase/browser";

type Pending = { turnId: string; recordingId: string; delayMs: number; key: string };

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
  const [pending, setPending] = useState<Pending | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const readyAt = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const base = `/api/v1/sessions/${sessionId}`;
  const turn = qa?.current_turn ?? null;

  const apply = useCallback(
    (state: QaState) => {
      setQa(state);
      setError(null);
      if (state.session_status !== "qa_in_progress") onFinished();
    },
    [onFinished],
  );

  const load = useCallback(async () => {
    try {
      apply(await getJson<QaState>(`${base}/qa`));
    } catch (cause) {
      setError(toApiError(cause));
    }
  }, [apply, base]);

  useEffect(() => {
    let active = true;
    getJson<QaState>(`${base}/qa`).then(
      (state) => active && apply(state),
      (cause) => active && setError(toApiError(cause)),
    );
    return () => {
      active = false;
    };
  }, [apply, base]);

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

  // Matikan mikrofon dan timer saat meninggalkan halaman.
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      if (recorder.current?.state === "recording") {
        recorder.current.onstop = null;
        recorder.current.stop();
      }
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  async function submit(target: Pending) {
    setPhase("thinking");
    setError(null);
    setPending(target);
    try {
      const state = await postJson<QaState>(
        `${base}/qa/turns/${target.turnId}/answer`,
        { recording_id: target.recordingId, pre_record_delay_ms: target.delayMs },
        target.key,
      );
      setPending(null);
      apply(state);
      if (state.session_status === "qa_in_progress") toast.success("Jawaban terkirim.", { duration: 3500, dedupeKey: "jawaban" });
    } catch (cause) {
      const failure = toApiError(cause);
      setError(failure);
      // Rekaman yang tidak terpakai tidak bisa dikirim ulang.
      if (failure.code === "AUDIO_MISSING" || failure.code === "VALIDATION_ERROR") setPending(null);
      setPhase("ready");
    }
  }

  async function send(id: string, blob: Blob, mime: AudioMime, durationMs: number, delayMs: number) {
    setPhase("thinking");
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
      if (upload.error) throw new ApiError("Unggah jawaban gagal. Rekam ulang jawabanmu.");
      await submit({ turnId: id, recordingId: target.recording_id, delayMs, key: crypto.randomUUID() });
    } catch (cause) {
      setError(toApiError(cause));
      setPhase("ready");
    }
  }

  async function startAnswer() {
    if (!turn) return;
    stopSpeaking();
    setError(null);
    const delayMs = readyAt.current ? Math.min(Math.round(performance.now() - readyAt.current), 600_000) : 0;
    const mime = pickMimeType();
    if (!canRecord() || !mime) {
      setError(new ApiError("Browser ini tidak mendukung perekaman."));
      return;
    }
    try {
      stream.current ??= await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError(new ApiError("Izin mikrofon ditolak. Izinkan akses mikrofon lalu coba lagi."));
      return;
    }

    const chunks: Blob[] = [];
    const instance = new MediaRecorder(stream.current, { mimeType: mime.full, audioBitsPerSecond: 32_000 });
    const started = performance.now();
    const id = turn.id;
    instance.ondataavailable = (event) => chunks.push(event.data);
    instance.onstop = () => {
      if (timer.current) clearInterval(timer.current);
      // Henti otomatis bisa melewati batas beberapa ratus milidetik.
      const durationMs = Math.min(Math.round(performance.now() - started), ANSWER_MAX_MS);
      if (durationMs < 1000) {
        setError(new ApiError("Jawaban terlalu singkat. Coba lagi."));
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
  }

  async function end() {
    const ok = await confirm({
      title: "Akhiri tanya jawab?",
      description: "Skor dihitung dari jawaban yang sudah ada.",
      confirmLabel: "Akhiri tanya jawab",
      cancelLabel: "Lanjut menjawab",
    });
    if (!ok) return;
    stopSpeaking();
    try {
      apply(await postJson<QaState>(`${base}/qa/end`, {}));
      toast.info("Tanya jawab diakhiri. Laporan sedang disiapkan.", { duration: 5000 });
    } catch (cause) {
      setError(toApiError(cause));
    }
  }

  if (!qa || !turn) {
    return error ? (
      <StatusView message={error.message} tone="alert" action={{ label: "Muat ulang", onAction: () => void load() }} />
    ) : (
      <StatusView message="Memuat pertanyaan." tone="status" busy />
    );
  }

  // Jawaban yang sudah tersimpan tetapi belum dinilai cukup dikirim ulang, tanpa merekam lagi.
  const retry =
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
      elapsedMs={elapsed}
      maxMs={ANSWER_MAX_MS}
      warningMs={ANSWER_WARNING_MS}
      roleLabel={roleLabel}
      error={error?.message ?? null}
      canResend={retry !== null}
      onResend={() => retry && void submit({ ...retry, key: retry.key ?? crypto.randomUUID() })}
      onReplay={() => void read(turn.question_text)}
      onStartAnswer={() => void startAnswer()}
      onStopAnswer={() => recorder.current?.stop()}
      onEnd={() => void end()}
    />
  );
}
