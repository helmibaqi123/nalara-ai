import { z } from "zod";

// Variabel rahasia masih opsional di tahap fondasi; dijadikan wajib saat fiturnya dipakai.
const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  SUPABASE_SECRET_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GROQ_API_KEY: z.string().optional(),
  CRON_SECRET: z.string().min(32).optional(),
  LLM_MODEL: z.string().default("gemini-3.5-flash-lite"),
  STT_MODEL: z.string().default("whisper-large-v3"),
  SUPABASE_AUDIO_BUCKET: z.string().default("audio"),
  DAILY_SESSION_QUOTA_DEFAULT: z.coerce.number().int().positive().default(3),
  LLM_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  STT_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
  AI_MOCK: z.enum(["0", "1"]).default("0"),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  // Baris kosong di .env (mis. `GROQ_API_KEY=`) dianggap belum diisi.
  const filled = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ""));
  const result = envSchema.safeParse(filled);

  if (!result.success) {
    // Hanya nama variabel; nilainya tidak boleh masuk pesan error.
    const names = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Environment variable tidak valid: ${names}`);
  }

  return result.data;
}

let cached: Env | undefined;

export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
