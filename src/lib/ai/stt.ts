import "server-only";

import { z } from "zod";

import { isMock, wait, type UsageRecorder } from "@/lib/ai/llm";
import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";

// Klien Groq Whisper. Waktu dikembalikan dalam milidetik.

const ENDPOINT = "https://api.groq.com/openai/v1/audio/transcriptions";

// Ambang bawaan Whisper untuk menganggap segmen sebagai hening (bukan angka dari dokumentasi Groq).
const NO_SPEECH_PROB = 0.6;
const LOW_LOGPROB = -1;
// Kalimat yang sering dikarang Whisper saat hening dan tidak mungkin diucapkan penyaji.
const HALLUCINATIONS = /terima kasih (telah|sudah) menonton|sampai jumpa di video/i;

export type SttWord = { w: string; start_ms: number; end_ms: number };
export type SttSegment = { start_ms: number; end_ms: number; text: string };
export type Transcription = {
  text: string;
  words: SttWord[];
  segments: SttSegment[];
  duration_ms: number;
  dropped_segments: number;
};

const responseSchema = z.object({
  text: z.string().default(""),
  duration: z.number().nonnegative().optional(),
  segments: z
    .array(
      z.object({
        start: z.number(),
        end: z.number(),
        text: z.string(),
        no_speech_prob: z.number().optional(),
        avg_logprob: z.number().optional(),
      }),
    )
    .default([]),
  words: z.array(z.object({ word: z.string(), start: z.number(), end: z.number() })).default([]),
});

// Contoh ujaran ragu agar Whisper tidak membuang kata penambal. Dipakai hanya untuk presentasi:
// pada jawaban, "eee" yang tertulis akan dianggap awal bicara dan mengubah skor kesigapan.
export const FILLER_HINT = "Eee, jadi, emm, saya, eee, mau menjelaskan, anu, apa namanya, hmm, eee, begitu.";

const ms = (seconds: number) => Math.max(Math.round(seconds * 1000), 0);

export function parseTranscription(body: unknown, fallbackDurationMs: number): Transcription {
  const data = responseSchema.parse(body);
  const silent = (s: (typeof data.segments)[number]) =>
    ((s.no_speech_prob ?? 0) > NO_SPEECH_PROB && (s.avg_logprob ?? 0) < LOW_LOGPROB) || HALLUCINATIONS.test(s.text);

  const kept = data.segments.filter((segment) => !silent(segment));
  const dropped = data.segments.filter(silent);
  const inDropped = (word: { start: number; end: number }) => {
    const middle = (word.start + word.end) / 2;
    return dropped.some((segment) => middle >= segment.start && middle <= segment.end);
  };

  const segments = kept
    .map((segment) => ({ start_ms: ms(segment.start), end_ms: ms(segment.end), text: segment.text.trim() }))
    .filter((segment) => segment.text);

  return {
    text: segments.map((segment) => segment.text).join(" "),
    segments,
    words: data.words
      .filter((word) => !inDropped(word) && word.word.trim())
      .map((word) => ({ w: word.word.trim(), start_ms: ms(word.start), end_ms: ms(word.end) })),
    duration_ms: data.duration ? ms(data.duration) : fallbackDurationMs,
    dropped_segments: dropped.length,
  };
}

function mockTranscription(durationMs: number): Transcription {
  const text =
    "Selamat pagi. Pada presentasi ini saya membahas aplikasi pencatatan panen untuk petani. " +
    "Masalahnya adalah catatan panen masih ditulis di kertas sehingga sering hilang. " +
    "Solusi kami sudah diuji dan membantu petani menyimpan data. Sekian dan terima kasih.";
  const tokens = text.split(" ");
  const step = Math.max(Math.floor(durationMs / tokens.length), 1);
  const words = tokens.map((w, i) => ({ w, start_ms: i * step, end_ms: i * step + step }));
  return { text, words, segments: [{ start_ms: 0, end_ms: durationMs, text }], duration_ms: durationMs, dropped_segments: 0 };
}

export async function transcribe(options: {
  audio: Blob;
  mime: string;
  fallbackDurationMs: number;
  record: UsageRecorder;
  /** Parameter "prompt" Whisper: contoh gaya penulisan. */
  hint?: string;
}): Promise<Transcription> {
  if (isMock()) return mockTranscription(options.fallbackDurationMs);

  const env = getEnv();
  if (!env.GROQ_API_KEY) throw new AppError("INTERNAL", "Layanan transkripsi belum dikonfigurasi.");
  const extension = options.mime.split("/")[1];
  const base = { kind: "stt" as const, provider: "groq", model: env.STT_MODEL, prompt_id: null, tokens_in: null, tokens_out: null };

  for (let attempt = 0; ; attempt++) {
    const form = new FormData();
    form.set("file", options.audio, `rekaman.${extension}`);
    form.set("model", env.STT_MODEL);
    form.set("language", "id");
    if (options.hint) form.set("prompt", options.hint);
    form.set("temperature", "0");
    form.set("response_format", "verbose_json");
    form.append("timestamp_granularities[]", "word");
    form.append("timestamp_granularities[]", "segment");

    const started = Date.now();
    const retry = attempt === 0;
    const failed = () => record("error", null);
    const record = (status: "ok" | "error", seconds: number | null) =>
      options.record({ ...base, status, audio_seconds: seconds, latency_ms: Date.now() - started });

    let response: Response;
    try {
      response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` },
        body: form,
        signal: AbortSignal.timeout(env.STT_TIMEOUT_MS),
      });
    } catch {
      await failed();
      if (retry) continue;
      throw new AppError("UPSTREAM_FAILED", "Layanan transkripsi tidak merespons. Coba lagi.");
    }

    if (response.ok) {
      const result = parseTranscription(await response.json(), options.fallbackDurationMs);
      await record("ok", result.duration_ms / 1000);
      return result;
    }

    await failed();
    log("warn", "transkripsi gagal", { provider: "groq", status: response.status });

    if (response.status === 429) {
      const seconds = Number(response.headers.get("retry-after")) || 2;
      if (retry && seconds <= 10) {
        await wait(seconds * 1000);
        continue;
      }
      throw new AppError("PROVIDER_BUSY", "Layanan transkripsi sedang penuh. Coba lagi beberapa menit lagi.");
    }
    if (response.status >= 500 && retry) {
      await wait(1000);
      continue;
    }
    throw new AppError("UPSTREAM_FAILED", "Rekaman tidak bisa ditranskripsi. Coba lagi.");
  }
}
