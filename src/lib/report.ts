// Laporan: skor dihitung kode, AI hanya menulis ringkasan dan saran.
// Klien admin melewati RLS: setiap query di sini WAJIB memfilter user_id.
import type { AspectScore, Report } from "@/components/types";
import { InvalidOutputError } from "@/lib/ai/llm";
import { runAdvice, type AdviceResult } from "@/lib/ai/tasks/advice";
import { sessionModules } from "@/lib/ai/tasks/context";
import { aspectEvidence, type EvidenceInput } from "@/lib/analysis/report-evidence";
import { computeScores, type AnswerEvaluation, type AspectResult } from "@/lib/analysis/scoring";
import type { SpeechMetrics } from "@/lib/analysis/speech-metrics";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";
import { content, readabilityThresholds } from "@/lib/modules";
import { getOwnedSession } from "@/lib/sessions";
import type { AdminClient } from "@/lib/supabase/admin";
import type { Json, SessionRow } from "@/lib/supabase/types";
import { hasAiBudget, usageRecorder } from "@/lib/usage";

export const DISCLAIMER =
  "Skor ini umpan balik latihan, bukan penilaian resmi. Yang dinilai penyampaian, jawaban, dan bentuk slide, " +
  "bukan mutu atau kebenaran karyamu. AI dan transkripsi bisa keliru, dan ambang penilaian belum dikalibrasi.";

const MAX_PRIORITIES = 5;

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa diproses.");
}

async function loadMaterial(db: AdminClient, userId: string, sessionId: string) {
  const [slides, review, analysis, turns, transcripts] = await Promise.all([
    db.from("deck_slides").select("slide_no, word_count, min_font_size_pt").eq("session_id", sessionId)
      .eq("user_id", userId).order("slide_no", { ascending: true }),
    db.from("deck_reviews").select("structure_items").eq("session_id", sessionId).eq("user_id", userId).maybeSingle(),
    db.from("presentation_analyses").select("metrics, language_findings, coverage_findings, speech_structure")
      .eq("session_id", sessionId).eq("user_id", userId).maybeSingle(),
    db.from("qa_turns")
      .select("seq, question_text, parent_turn_id, status, is_challenge, answer_text, silence_before_ms, evaluation")
      .eq("session_id", sessionId).eq("user_id", userId).order("seq", { ascending: true }),
    db.from("transcripts").select("text").eq("session_id", sessionId).eq("user_id", userId)
      .order("created_at", { ascending: true }),
  ]);
  for (const result of [slides, review, analysis, turns, transcripts]) check(result.error);

  return {
    slides: slides.data ?? [],
    structureItems: (review.data?.structure_items ?? null) as EvidenceInput["structureItems"],
    analysis: analysis.data,
    metrics: (analysis.data?.metrics ?? null) as SpeechMetrics | null,
    answered: (turns.data ?? []).filter((turn) => turn.status !== "asked"),
    transcript: transcripts.data?.at(-1)?.text ?? "",
  };
}

const percent = (value: number) => `${Math.round(value * 100)}%`;
const labelOf = (id: string) => content.rubric.aspects.find((aspect) => aspect.id === id)?.label ?? id;

function aspectLine(aspect: AspectResult, evidence: AspectScore["evidence"]): string {
  const score = aspect.score === null ? "tidak bisa diukur" : String(Math.round(aspect.score));
  const proof = evidence.slice(0, 3).map((item) => (item.slide_no ? `slide ${item.slide_no}: ${item.text}` : item.text));
  return [
    `- id: ${aspect.aspect_id}`,
    aspect.label,
    `skor: ${score}`,
    `bobot: ${percent(aspect.weight)}`,
    `perkiraan: ${aspect.is_estimate ? "ya" : "tidak"}`,
    `bukti: ${proof.join("; ") || "tidak ada"}`,
  ].join(" | ");
}

// Dipakai bila ringkasan dari AI tidak tersedia.
function fallbackSummary(aspects: AspectResult[], priority: string[]): string {
  const measured = aspects.filter((aspect) => aspect.score !== null);
  const best = [...measured].sort((a, b) => b.score! - a.score!)[0];
  const strength = best ? `Bagian terkuatmu: ${best.label.toLowerCase()}.` : "";
  const next = priority.length ? ` Prioritas latihan berikutnya: ${priority.slice(0, 2).map(labelOf).join(" dan ").toLowerCase()}.` : "";
  return `${strength}${next}`.trim();
}

async function storedReport(db: AdminClient, userId: string, session: SessionRow): Promise<Report> {
  const [report, scores, material] = await Promise.all([
    db.from("reports").select("total_score, summary, advice, weight_basis").eq("session_id", session.id)
      .eq("user_id", userId).maybeSingle(),
    db.from("aspect_scores").select("aspect_id, aspect_group, score, weight, is_estimate, evidence")
      .eq("session_id", session.id).eq("user_id", userId),
    loadMaterial(db, userId, session.id),
  ]);
  check(report.error);
  check(scores.error);
  if (!report.data) throw new AppError("NOT_FOUND", "Laporan tidak ditemukan.");

  const rows = scores.data ?? [];
  const aspects = content.rubric.aspects.flatMap((aspect): AspectScore[] => {
    const row = rows.find((item) => item.aspect_id === aspect.id);
    if (!row) return [];
    return [
      {
        aspect_id: aspect.id,
        label: aspect.label,
        group: row.aspect_group,
        score: row.score === null ? null : Number(row.score),
        weight: Number(row.weight),
        is_estimate: row.is_estimate,
        evidence: row.evidence as AspectScore["evidence"],
      },
    ];
  });

  return {
    session_id: session.id,
    total_score: Number(report.data.total_score),
    summary: report.data.summary ?? "",
    weights: report.data.weight_basis as Report["weights"],
    aspects,
    info: { wpm: material.metrics?.wpm ?? 0, duration_ms: material.metrics?.duration_ms ?? 0 },
    advice: report.data.advice as Report["advice"],
    transcript: { presentation: material.transcript },
    qa_turns: material.answered.map((turn) => ({
      seq: turn.seq,
      question_text: turn.question_text,
      answer_text: turn.answer_text,
      is_followup: turn.parent_turn_id !== null,
    })),
    disclaimer: DISCLAIMER,
  };
}

export async function getReport(db: AdminClient, userId: string, sessionId: string): Promise<Report> {
  const session = await getOwnedSession(db, userId, sessionId);
  if (session.status !== "completed") throw new AppError("INVALID_STATE", "Laporan belum tersedia.");
  return storedReport(db, userId, session);
}

export async function generateReport(db: AdminClient, userId: string, sessionId: string): Promise<Report> {
  const session = await getOwnedSession(db, userId, sessionId);
  if (session.status === "completed") return storedReport(db, userId, session);
  if (session.status !== "scoring") throw new AppError("INVALID_STATE", "Selesaikan tanya jawab terlebih dahulu.");

  const modules = sessionModules(session);
  const material = await loadMaterial(db, userId, sessionId);
  const { analysis, metrics, slides, structureItems } = material;
  const eventTypeId = modules.event.id;
  const answers = material.answered.map((turn) => ({
    number: turn.seq,
    is_challenge: turn.is_challenge,
    silence_before_ms: turn.silence_before_ms,
    evaluation: turn.evaluation as AnswerEvaluation | null,
  }));

  const shared = {
    rubric: content.rubric,
    slides: slides.map((slide) => ({
      slide_no: slide.slide_no,
      word_count: slide.word_count,
      min_font_size_pt: slide.min_font_size_pt === null ? null : Number(slide.min_font_size_pt),
    })),
    structureItems,
    speechStructure: (analysis?.speech_structure ?? null) as EvidenceInput["speechStructure"],
    languageFindings: (analysis?.language_findings ?? null) as EvidenceInput["languageFindings"],
    coverageFindings: (analysis?.coverage_findings ?? null) as EvidenceInput["coverageFindings"],
    metrics,
    answers,
  };

  const { aspects, total } = computeScores({ ...shared, eventTypeId });
  if (total === null) throw new AppError("INVALID_STATE", "Belum ada yang bisa dinilai dari sesi ini.");

  const evidenceInput: EvidenceInput = {
    ...shared,
    targetSec: session.target_duration_sec,
    readability: readabilityThresholds(),
  };
  const evidence = new Map(aspects.map((aspect) => [aspect.aspect_id, aspectEvidence(aspect.aspect_id, evidenceInput)]));

  // Prioritas ditentukan kode: skor rendah dan bobot besar.
  const priority = aspects
    .filter((aspect) => aspect.score !== null && aspect.score < 100)
    .sort((a, b) => (100 - b.score!) * b.weight - (100 - a.score!) * a.weight)
    .slice(0, MAX_PRIORITIES)
    .map((aspect) => aspect.aspect_id);

  // Skor tidak bergantung pada AI. Gangguan layanan bisa dicoba lagi selama percobaan masih ada; bila sudah habis
  // atau jawaban AI tidak terbaca, laporan tetap jadi dengan ringkasan kode agar latihan yang sudah selesai tidak buntu.
  let advice: AdviceResult | null = null;
  if (await hasAiBudget(db, userId, sessionId, "advice")) {
    try {
      advice = await runAdvice({
        modules,
        total,
        priority,
        aspects: aspects.map((aspect) => aspectLine(aspect, evidence.get(aspect.aspect_id)!)).join("\n"),
        examples: material.answered.flatMap((turn) => {
          const example = (turn.evaluation as AnswerEvaluation | null)?.better_answer_example;
          return example ? [{ question: turn.question_text, example }] : [];
        }),
        record: usageRecorder(db, userId, sessionId),
      });
    } catch (error) {
      if (!(error instanceof InvalidOutputError)) throw error;
      log("warn", "saran laporan gagal", { session_id: sessionId, code: error.code });
    }
  } else {
    log("warn", "batas saran laporan habis", { session_id: sessionId, code: "QUOTA_EXCEEDED" });
  }

  const owner = { session_id: sessionId, user_id: userId };
  check((await db.from("aspect_scores").delete().eq("session_id", sessionId).eq("user_id", userId)).error);
  const inserted = await db.from("aspect_scores").insert(
    aspects.map((aspect) => ({
      ...owner,
      aspect_id: aspect.aspect_id,
      aspect_group: aspect.group,
      score: aspect.score,
      weight: aspect.weight,
      is_estimate: aspect.is_estimate,
      evidence: evidence.get(aspect.aspect_id) as unknown as Json,
    })),
  );
  check(inserted.error);

  const weights = content.rubric.weights_by_event[eventTypeId];
  const saved = await db.from("reports").upsert({
    ...owner,
    total_score: total,
    summary: advice?.summary ?? fallbackSummary(aspects, priority),
    advice: advice?.advice ?? [],
    weight_basis: {
      basis: weights.basis,
      source: weights.source,
      groups: { tanya_jawab: weights.tanya_jawab, penyampaian: weights.penyampaian, slide: weights.slide },
    },
    scoring_version: content.rubric.version,
    llm_meta: advice?.meta ?? null,
  });
  check(saved.error);

  const completed = await db
    .from("sessions")
    .update({ status: "completed", total_score: total, completed_at: new Date().toISOString(), failed_stage: null })
    .eq("id", sessionId)
    .eq("user_id", userId)
    .eq("status", "scoring");
  check(completed.error);
  // Teks slide tidak diperlukan lagi setelah laporan jadi.
  check((await db.from("deck_slides").update({ text: null, title: null }).eq("session_id", sessionId).eq("user_id", userId)).error);

  return storedReport(db, userId, { ...session, status: "completed" });
}
