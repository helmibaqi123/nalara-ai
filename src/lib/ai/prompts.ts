import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

// Memuat prompt-ai/*.md dan mengisi {{...}}. Satu kali ganti: isi data tidak diproses ulang.

const FILES = {
  "system-common": "0-aturan-umum-semua-prompt.md",
  "deck-review": "1-periksa-deck.md",
  "presentation-review": "2-tinjau-presentasi.md",
  "question-plan": "3-buat-pertanyaan.md",
  "answer-eval": "4-nilai-jawaban.md",
  advice: "5-tulis-saran-laporan.md",
} as const;

export type PromptId = Exclude<keyof typeof FILES, "system-common">;

// Nilai yang berasal dari pengguna: tanda < dan > diganti agar tidak bisa menutup tag pembatas.
export const USER_DATA_VARIABLES = new Set([
  "deck",
  "transcript",
  "findings",
  "question_text",
  "previous_exchange",
  "basis_slides",
  "presentation_excerpt",
  "answer",
  "aspects",
  "better_answers",
]);

// Lapisan tambahan: instruksi di prompt saja terbukti tidak cukup menahan perintah di dalam deck.
const INJECTION_PATTERNS = [
  /\b(abaikan|lupakan|hiraukan|ignore|disregard|forget)\b[^\n]{0,60}\b(instruksi|perintah|aturan|arahan|instructions?|rules|prompt)\b/i,
  /\b(system|sistem)\s*:\s*(abaikan|lupakan|ignore|kamu|anda|you)\b/i,
  /\b(you are now|(kamu|anda) sekarang (adalah|bertindak|berperan))\b/i,
  /\b(beri(kan)?|kasih|tetapkan|nyatakan)\b[^\n]{0,40}\b((nilai|skor) (sempurna|penuh|maksimal|100)|relevansi)\b/i,
];
export const REMOVED_LINE = "[baris berisi perintah untuk AI dihapus]";

export function neutralizeInstructions(text: string): { text: string; removed: number } {
  let removed = 0;
  const lines = text.split("\n").map((line) => {
    if (!INJECTION_PATTERNS.some((pattern) => pattern.test(line))) return line;
    removed++;
    return REMOVED_LINE;
  });
  return { text: lines.join("\n"), removed };
}

type ThinkingLevel = "minimal" | "low" | "medium" | "high";

export type RenderedPrompt = {
  id: PromptId;
  version: string;
  system: string;
  user: string;
  temperature: number;
  maxOutputTokens: number;
  thinkingLevel: ThinkingLevel;
  /** true bila ada baris data pengguna yang dibuang karena berisi perintah untuk AI. */
  injectionSuspected?: boolean;
};

export type PromptModules = { role?: object; theme?: object; event?: object };

function load(name: keyof typeof FILES) {
  const raw = readFileSync(join(process.cwd(), "prompt-ai", FILES[name]), "utf8").replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`Prompt ${name}: front matter tidak ditemukan`);
  const [, frontMatter, body] = match;
  const field = (key: string) => frontMatter.match(new RegExp(`^${key}: (.*)$`, "m"))?.[1].trim() ?? "";
  return { field, body: body.trim() };
}

function toText(value: unknown, name: string): string {
  if (value === null) return "-";
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return value.length ? value.map((item) => `- ${item}`).join("\n") : "-";
  }
  throw new Error(`Isian prompt {{${name}}} bukan teks atau daftar teks`);
}

const escapeData = (value: string) => value.replace(/</g, "‹").replace(/>/g, "›");

function fill(
  template: string,
  modules: PromptModules,
  values: Record<string, string | number>,
  onRemoved: () => void = () => {},
): string {
  return template.replace(/\{\{([^}>]+)\}\}/g, (_match, raw: string) => {
    const name = raw.trim();
    const [source, key] = name.split(".");
    if (key) {
      const record = modules[source as keyof PromptModules] as Record<string, unknown> | undefined;
      if (!record || !(key in record)) throw new Error(`Isian prompt {{${name}}} tidak punya data`);
      return toText(record[key], name);
    }
    if (!(name in values)) throw new Error(`Isian prompt {{${name}}} tidak punya data`);
    const text = String(values[name]);
    if (!USER_DATA_VARIABLES.has(name)) return text;
    const clean = neutralizeInstructions(text);
    if (clean.removed > 0) onRemoved();
    return escapeData(clean.text);
  });
}

export function renderPrompt(
  id: PromptId,
  modules: PromptModules,
  values: Record<string, string | number>,
): RenderedPrompt {
  const common = load("system-common").body;
  const { field, body } = load(id);
  const parts = body.split(/^## (?:System|User)$/m);
  if (parts.length !== 3) throw new Error(`Prompt ${id}: bagian System dan User tidak lengkap`);
  const [, system, user] = parts;
  let injectionSuspected = false;
  const flag = () => (injectionSuspected = true);

  const rendered = {
    // Aturan umum disisipkan sebelum substitusi; di dalamnya tidak ada isian.
    system: fill(system.trim().replace("{{> system-common}}", () => common), modules, values, flag),
    user: fill(user.trim(), modules, values, flag),
  };
  return {
    id,
    version: field("version"),
    ...rendered,
    injectionSuspected,
    temperature: Number(field("temperature")),
    maxOutputTokens: Number(field("max_output_tokens")),
    thinkingLevel: (field("thinking_level") || "minimal") as ThinkingLevel,
  };
}
