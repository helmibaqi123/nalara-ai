"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { AnalysisStepItem } from "@/components/analysis/analysis-step-indicator";
import { QaView } from "@/components/qa-view";
import type { QaPhase } from "@/components/types";
import { postJson } from "@/features/practice/api";
import { pickMimeType, type AudioMime } from "@/features/recording/media";
import { createClient } from "@/lib/supabase/browser";

export type QaTurn = {
  id: string;
  seq: number;
  question_text: string;
  is_followup: boolean;
  slide_nos?: number[];
};

export type QaStatePayload = {
  session_status: string;
  answered_count: number;
  target_count: number;
  current_turn: QaTurn | null;
};

type QaSessionProps = {
  sessionId: string;
  roleLabel: string;
  initialState: QaStatePayload;
};

type PendingUpload = {
  turnId: string;
  blob: Blob;
  mime: AudioMime;
  durationMs: number;
  preRecordDelayMs: number;
  idempotencyKey: string;
  recordingId?: string;
};

export function QaSession({ sessionId, roleLabel, initialState }: QaSessionProps) {
  const router = useRouter();
  const [qaState, setQaState] = useState<QaStatePayload>(initialState);
  const [phase, setPhase] = useState<QaPhase>("ready");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(
    initialState.session_status === "scoring" || initialState.session_status === "completed",
  );
  const [evalBusy, setEvalBusy] = useState(false);

  const speechEndAtRef = useRef<number | null>(null);
  const recStartAtRef = useRef<number>(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingUploadRef = useRef<PendingUpload | null>(null);
  const submittingRef = useRef(false);

  const speechSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stopRecordingResources = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const speakQuestion = useCallback(
    (text: string) => {
      if (!speechSupported) {
        speechEndAtRef.current = Date.now();
        setPhase("ready");
        return;
      }

      stopSpeech();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.onstart = () => setPhase("speaking");
      utterance.onend = () => {
        speechEndAtRef.current = Date.now();
        setPhase((curr) => (curr === "speaking" ? "ready" : curr));
      };
      utterance.onerror = () => {
        speechEndAtRef.current = Date.now();
        setPhase((curr) => (curr === "speaking" ? "ready" : curr));
      };

      setPhase("speaking");
      window.speechSynthesis.speak(utterance);
    },
    [speechSupported, stopSpeech],
  );

  // Bersihkan semua resource audio dan SpeechSynthesis saat komponen unmount.
  useEffect(() => {
    return () => {
      stopSpeech();
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
      stopRecordingResources();
    };
  }, [stopRecordingResources, stopSpeech]);

  const runFinalReport = useCallback(async () => {
    setCompleted(true);
    setEvalBusy(true);
    setError(null);
    try {
      await postJson(`/api/v1/sessions/${sessionId}/report`, {});
      router.replace(`/sesi/${sessionId}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Penilaian akhir gagal diproses. Coba lagi.",
      );
    } finally {
      setEvalBusy(false);
    }
  }, [router, sessionId]);

  const submitPendingUpload = useCallback(
    async (pending: PendingUpload) => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      setPhase("thinking");
      setError(null);

      try {
        let recordingId = pending.recordingId;
        if (!recordingId) {
          const target = await postJson<{
            recording_id: string;
            path: string;
            token: string;
          }>(`/api/v1/sessions/${sessionId}/recordings`, {
            kind: "answer",
            qa_turn_id: pending.turnId,
            mime_type: pending.mime,
            size_bytes: pending.blob.size,
            duration_ms: pending.durationMs,
          });
          const { error: uploadError } = await createClient()
            .storage.from("audio")
            .uploadToSignedUrl(target.path, target.token, pending.blob, {
              contentType: pending.mime,
            });
          if (uploadError) throw new Error("Unggah jawaban gagal. Coba lagi.");
          recordingId = target.recording_id;
          pending.recordingId = recordingId;
        }

        const response = await fetch(
          `/api/v1/sessions/${sessionId}/qa/turns/${pending.turnId}/answer`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Idempotency-Key": pending.idempotencyKey,
            },
            body: JSON.stringify({
              recording_id: recordingId,
              pre_record_delay_ms: pending.preRecordDelayMs,
            }),
          },
        );
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(body?.error?.message ?? "Gagal memproses jawaban. Coba lagi.");
        }

        const nextState = body as QaStatePayload;
        pendingUploadRef.current = null;
        setQaState(nextState);

        if (nextState.session_status === "scoring" || !nextState.current_turn) {
          await runFinalReport();
        } else {
          speakQuestion(nextState.current_turn.question_text);
        }
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Gagal mengirim jawaban.");
        setPhase("ready");
      } finally {
        submittingRef.current = false;
      }
    },
    [runFinalReport, sessionId, speakQuestion],
  );

  const handleStartAnswer = useCallback(async () => {
    if (!qaState.current_turn || phase === "recording" || phase === "thinking") return;
    stopSpeech();
    setError(null);

    const mime = pickMimeType();
    if (!mime) {
      setError("Browser ini tidak mendukung perekaman audio.");
      return;
    }

    const preRecordDelayMs = speechEndAtRef.current
      ? Math.max(0, Date.now() - speechEndAtRef.current)
      : 0;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);

      const tickWave = () => {
        analyser.getFloatTimeDomainData(samples);
        const rms = Math.sqrt(
          samples.reduce((sum, v) => sum + v * v, 0) / samples.length,
        );
        setMicLevel(Math.min(rms * 8, 1));
        rafRef.current = requestAnimationFrame(tickWave);
      };
      tickWave();

      const chunks: Blob[] = [];
      const instance = new MediaRecorder(stream, {
        mimeType: mime.full,
        audioBitsPerSecond: 32_000,
      });
      const turnId = qaState.current_turn.id;

      instance.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      instance.onstop = () => {
        const durationMs = Math.max(1000, Math.round(performance.now() - recStartAtRef.current));
        stopRecordingResources();
        const pending: PendingUpload = {
          turnId,
          blob: new Blob(chunks, { type: mime.base }),
          mime: mime.base,
          durationMs,
          preRecordDelayMs,
          idempotencyKey: crypto.randomUUID(),
        };
        pendingUploadRef.current = pending;
        void submitPendingUpload(pending);
      };

      recorderRef.current = instance;
      recStartAtRef.current = performance.now();
      setElapsedMs(0);
      timerRef.current = setInterval(() => {
        setElapsedMs(performance.now() - recStartAtRef.current);
      }, 250);

      instance.start(1000);
      setPhase("recording");
    } catch {
      stopRecordingResources();
      setError("Mikrofon tidak bisa diakses. Periksa izin mikrofon lalu coba lagi.");
    }
  }, [phase, qaState.current_turn, stopRecordingResources, stopSpeech, submitPendingUpload]);

  const handleStopAnswer = useCallback(() => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }, []);

  const handleEndEarly = useCallback(async () => {
    stopSpeech();
    setPhase("thinking");
    setError(null);
    try {
      await postJson(`/api/v1/sessions/${sessionId}/qa/end`, {});
      await runFinalReport();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal mengakhiri tanya jawab.");
      setPhase("ready");
    }
  }, [runFinalReport, sessionId, stopSpeech]);

  const evalSteps: AnalysisStepItem[] = [
    { id: "grade", label: `Menilai ${qaState.answered_count} jawaban`, status: "completed" },
    { id: "score", label: "Menghitung skor", status: error ? "failed" : "processing" },
    { id: "advice", label: "Menyiapkan saran perbaikan", status: "pending" },
  ];

  return (
    <QaView
      answeredCount={qaState.answered_count}
      targetCount={qaState.target_count}
      questionText={qaState.current_turn?.question_text ?? ""}
      isFollowup={qaState.current_turn?.is_followup ?? false}
      slideNos={qaState.current_turn?.slide_nos ?? []}
      roleLabel={roleLabel}
      phase={phase}
      elapsedMs={elapsedMs}
      micLevel={micLevel}
      speechSupported={speechSupported}
      error={error}
      completed={completed}
      evaluationSteps={evalSteps}
      evaluationBusy={evalBusy}
      onReplay={() => {
        if (qaState.current_turn) speakQuestion(qaState.current_turn.question_text);
      }}
      onStartAnswer={() => void handleStartAnswer()}
      onStopAnswer={handleStopAnswer}
      onEnd={() => void handleEndEarly()}
      onRetry={() => {
        if (completed) {
          void runFinalReport();
        } else if (pendingUploadRef.current) {
          void submitPendingUpload(pendingUploadRef.current);
        }
      }}
    />
  );
}
