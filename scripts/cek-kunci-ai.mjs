// Memeriksa API key tanpa menampilkannya.
// Jalankan: node --env-file=.env.local scripts/cek-kunci-ai.mjs
const say = (line) => process.stdout.write(`${line}\n`);

const llmModel = process.env.LLM_MODEL || "gemini-3.5-flash-lite";
const sttModel = process.env.STT_MODEL || "whisper-large-v3";

async function check(name, variable, url, headers, modelFound) {
  const key = process.env[variable];
  if (!key) return say(`${name}: ${variable} belum diisi di .env.local`);

  try {
    const response = await fetch(url, { headers: headers(key), signal: AbortSignal.timeout(20_000) });
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      return say(`${name}: key ditolak (HTTP ${response.status}). Buat ulang atau periksa salinannya.`);
    }
    if (!response.ok) return say(`${name}: gagal (HTTP ${response.status})`);
    say((await modelFound(response)) ? `${name}: OK` : `${name}: key benar, tetapi model tidak ditemukan`);
  } catch (error) {
    say(`${name}: tidak bisa menghubungi layanan (${error.name})`);
  }
}

await check(
  `Gemini (${llmModel})`,
  "GEMINI_API_KEY",
  `https://generativelanguage.googleapis.com/v1beta/models/${llmModel}`,
  (key) => ({ "x-goog-api-key": key }),
  async () => true,
);

await check(
  `Groq (${sttModel})`,
  "GROQ_API_KEY",
  "https://api.groq.com/openai/v1/models",
  (key) => ({ Authorization: `Bearer ${key}` }),
  async (response) => (await response.json()).data?.some((model) => model.id === sttModel),
);
