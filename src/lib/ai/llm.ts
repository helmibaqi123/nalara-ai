import "server-only";

import type { z } from "zod";

import type { RenderedPrompt } from "@/lib/ai/prompts";
import { toResponseSchema } from "@/lib/ai/schemas";
import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";

// Klien Gemini (Interactions API). Satu-satunya jalan memanggil LLM.

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const API_REVISION = "2026-05-20";
// Jeda sebelum mencoba lagi saat server penyedia bermasalah (5xx), yang cukup sering terjadi.
const SERVER_ERROR_DELAYS_MS = [1000, 3000];

export type AiUsage = {
  kind: "llm" | "stt";
  provider: string;
  model: string;
  prompt_id: string | null;
  tokens_in: number | null;
  tokens_out: number | null;
  audio_seconds: number | null;
  latency_ms: number;
  status: "ok" | "error";
};

export type UsageRecorder = (usage: AiUsage) => Promise<void>;

export type LlmMeta = { model: string; prompt_id: string; prompt_version: string; attempts: number };

// Model menjawab, tetapi isinya tidak bisa dipakai. Dibedakan dari gangguan jaringan atau layanan,
// karena hanya kasus ini yang boleh dilewati; gangguan harus bisa dicoba lagi oleh pengguna.
export class InvalidOutputError extends AppError {
  constructor() {
    super("UPSTREAM_FAILED", "Layanan AI memberi jawaban yang tidak bisa dibaca. Coba lagi.");
  }
}

// AI tiruan untuk development tanpa kuota; tidak pernah aktif di produksi.
export const isMock = () => getEnv().AI_MOCK === "1" && process.env.VERCEL_ENV !== "production";

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type InteractionResponse = {
  status?: string;
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
  usage?: { total_input_tokens?: number; total_output_tokens?: number; total_thought_tokens?: number };
};

function outputText(body: InteractionResponse): string {
  return (body.steps ?? [])
    .filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .map((part) => (part.type === "text" ? (part.text ?? "") : ""))
    .join("");
}

// Satu panggilan, dengan coba ulang untuk gangguan sementara.
async function callModel(
  prompt: RenderedPrompt,
  responseSchema: unknown,
  feedback: string,
  record: UsageRecorder,
): Promise<string> {
  const env = getEnv();
  const key = env.GEMINI_API_KEY;
  if (!key) throw new AppError("INTERNAL", "Layanan AI belum dikonfigurasi.");

  const base = { kind: "llm" as const, provider: "google", model: env.LLM_MODEL, prompt_id: prompt.id, audio_seconds: null };

  for (let attempt = 0; ; attempt++) {
    const started = Date.now();
    const failed = () =>
      record({ ...base, tokens_in: null, tokens_out: null, latency_ms: Date.now() - started, status: "error" });
    const retry = attempt === 0;

    let response: Response;
    try {
      response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key, "Api-Revision": API_REVISION },
        body: JSON.stringify({
          model: env.LLM_MODEL,
          system_instruction: prompt.system,
          input: feedback ? `${prompt.user}\n\n${feedback}` : prompt.user,
          // Jangan simpan permintaan di sisi penyedia.
          store: false,
          generation_config: {
            temperature: prompt.temperature,
            max_output_tokens: prompt.maxOutputTokens,
            thinking_level: prompt.thinkingLevel,
          },
          response_format: { type: "text", mime_type: "application/json", schema: responseSchema },
        }),
        signal: AbortSignal.timeout(env.LLM_TIMEOUT_MS),
      });
    } catch {
      await failed();
      if (retry) continue;
      throw new AppError("UPSTREAM_FAILED", "Layanan AI tidak merespons. Coba lagi.");
    }

    if (response.ok) {
      const body = (await response.json().catch(() => ({}))) as InteractionResponse;
      const usage = body.usage;
      await record({
        ...base,
        tokens_in: usage?.total_input_tokens ?? null,
        tokens_out: usage ? (usage.total_output_tokens ?? 0) + (usage.total_thought_tokens ?? 0) : null,
        latency_ms: Date.now() - started,
        status: "ok",
      });
      // "incomplete" berarti jatah token habis: anggap keluaran tidak sah.
      return body.status && body.status !== "completed" ? "" : outputText(body);
    }

    await failed();
    log("warn", "panggilan LLM gagal", { provider: "google", prompt_id: prompt.id, status: response.status });

    if (response.status === 429) {
      const seconds = Number(response.headers.get("retry-after")) || 2;
      if (retry) {
        await wait(Math.min(seconds, 10) * 1000);
        continue;
      }
      throw new AppError("PROVIDER_BUSY", "Layanan AI sedang penuh. Coba lagi beberapa menit lagi.");
    }
    if (response.status >= 500 && attempt < SERVER_ERROR_DELAYS_MS.length) {
      await wait(SERVER_ERROR_DELAYS_MS[attempt]);
      continue;
    }
    throw new AppError("UPSTREAM_FAILED", "Layanan AI gagal memproses permintaan. Coba lagi.");
  }
}

function parseJson<S extends z.ZodType>(text: string, schema: S): z.infer<S> | null {
  try {
    const result = schema.safeParse(JSON.parse(text));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/**
 * Meminta JSON sesuai skema. `check` mengembalikan daftar pelanggaran aturan isi;
 * bila ada, model diminta memperbaiki satu kali. Pelanggaran yang tersisa dikembalikan ke pemanggil.
 */
export async function generateJson<S extends z.ZodType>(options: {
  prompt: RenderedPrompt;
  schema: S;
  record: UsageRecorder;
  mock: () => z.infer<S>;
  check?: (value: z.infer<S>) => string[];
}): Promise<{ data: z.infer<S>; problems: string[]; meta: LlmMeta }> {
  type T = z.infer<S>;
  const { prompt, schema, record } = options;
  const check: (value: T) => string[] = options.check ?? (() => []);
  const meta = (attempts: number): LlmMeta => ({
    model: isMock() ? "mock" : getEnv().LLM_MODEL,
    prompt_id: prompt.id,
    prompt_version: prompt.version,
    attempts,
  });

  if (isMock()) {
    const data = options.mock();
    return { data, problems: check(data), meta: meta(1) };
  }

  const responseSchema = toResponseSchema(schema);
  let feedback = "";
  let best: { data: T; problems: string[]; meta: LlmMeta } | null = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const data = parseJson(await callModel(prompt, responseSchema, feedback, record), schema);
    if (data === null) {
      feedback = "PERBAIKAN: keluaran sebelumnya tidak sesuai skema. Kirim satu objek JSON lengkap.";
      continue;
    }
    const problems = check(data);
    if (!best || problems.length <= best.problems.length) best = { data, problems, meta: meta(attempt) };
    if (problems.length === 0) break;
    feedback = `PERBAIKAN: keluaran sebelumnya ditolak karena ${problems.join("; ")}. Kirim ulang objek JSON lengkap.`;
  }

  if (!best) throw new InvalidOutputError();
  return best;
}
