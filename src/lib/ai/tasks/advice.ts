import "server-only";

import { generateJson, type LlmMeta, type UsageRecorder } from "@/lib/ai/llm";
import { renderPrompt } from "@/lib/ai/prompts";
import { adviceSchema } from "@/lib/ai/schemas";
import type { SessionModules } from "@/lib/ai/tasks/context";
import { spokenNumbers } from "@/lib/analysis/numbers";

// Bilangan kecil seperti "tiga bagian" bukan data, jadi tidak diperiksa asalnya.
const SMALL_NUMBER = 10;

export type AdviceItem = { aspect_id: string; advice: string; example_from_user: string | null };

export type AdviceResult = {
  summary: string | null;
  advice: AdviceItem[];
  meta: LlmMeta & { injection_detected: boolean };
};

export async function runAdvice(input: {
  modules: SessionModules;
  total: number;
  priority: string[];
  /** Ringkasan aspek, skor, bobot, dan bukti; satu-satunya sumber angka yang sah. */
  aspects: string;
  examples: { question: string; example: string }[];
  record: UsageRecorder;
}): Promise<AdviceResult> {
  const { modules, total, priority, aspects, examples, record } = input;
  const exampleTexts = new Set(examples.map((item) => item.example));
  const exampleBlock = examples.length
    ? examples.map((item) => `Pertanyaan: ${item.question}\nContoh: ${item.example}`).join("\n\n")
    : "tidak ada";

  const known = new Set(spokenNumbers([String(total), aspects, exampleBlock].join("\n")).map((n) => Number(n.replace("%", ""))));
  const grounded = (text: string) =>
    spokenNumbers(text).every((raw) => {
      const value = Number(raw.replace("%", ""));
      return known.has(value) || (!raw.endsWith("%") && value <= SMALL_NUMBER);
    });

  const prompt = renderPrompt("advice", modules, {
    total_score: Math.round(total),
    priority_aspect_ids: priority.length ? priority.map((id) => `- ${id}`).join("\n") : "(tidak ada)",
    aspects,
    better_answers: exampleBlock,
  });
  known.add(Math.round(total));

  const { data, meta } = await generateJson({
    prompt,
    schema: adviceSchema,
    record,
    mock: () => ({
      summary: "Kamu sudah menyelesaikan latihan. Fokuskan latihan berikutnya pada prioritas di bawah.",
      advice: priority.map((aspect_id) => ({ aspect_id, advice: "Latih bagian ini sekali lagi.", example_from_user: null })),
      injection_detected: false,
    }),
    check: (value) => {
      const problems: string[] = [];
      const ids = value.advice.map((item) => item.aspect_id);
      if (ids.length !== priority.length || !priority.every((id) => ids.includes(id))) {
        problems.push(`advice harus berisi tepat satu entri untuk: ${priority.join(", ") || "(kosong)"}`);
      }
      if (!grounded(value.summary) || !value.advice.every((item) => grounded(item.advice))) {
        problems.push("hanya boleh menyebut angka yang ada di data");
      }
      return problems;
    },
  });

  return {
    // Ringkasan berisi angka karangan dibuang; pemanggil memakai ringkasan buatan kode.
    summary: data.summary.trim() && grounded(data.summary) ? data.summary.trim().slice(0, 800) : null,
    advice: priority.flatMap((id) => {
      const item = data.advice.find((entry) => entry.aspect_id === id);
      if (!item || !item.advice.trim() || !grounded(item.advice)) return [];
      return [
        {
          aspect_id: id,
          advice: item.advice.trim().slice(0, 500),
          example_from_user:
            item.example_from_user && exampleTexts.has(item.example_from_user.trim()) ? item.example_from_user.trim() : null,
        },
      ];
    }),
    meta: { ...meta, injection_detected: data.injection_detected || Boolean(prompt.injectionSuspected) },
  };
}
