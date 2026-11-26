"use client";

import { useState, type FormEvent } from "react";

import { extractDeck, type ExtractedDeck } from "@/features/deck/extract";
import { postJson } from "@/features/practice/api";
import { MicTest } from "@/features/recording/mic-test";
import { Presenter, type Recording } from "@/features/recording/presenter";
import type { SlideMetric } from "@/lib/analysis/deck-metrics";
import { createClient } from "@/lib/supabase/browser";

type Option = { id: string; label: string };
type Props = {
  eventTypes: (Option & { allowed_roles: string[] })[];
  roles: Option[];
  themes: Option[];
  referenceHeight: number;
};

type Step = "form" | "review" | "mic" | "present" | "upload" | "done";

const field = "rounded-lg border border-neutral-400 bg-white px-3 py-2 disabled:opacity-60";
const primary = "self-start rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-50";

export function PracticeFlow({ eventTypes, roles, themes, referenceHeight }: Props) {
  const [step, setStep] = useState<Step>("form");
  const [eventType, setEventType] = useState("");
  const [role, setRole] = useState("");
  const [theme, setTheme] = useState("");
  const [minutes, setMinutes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [deck, setDeck] = useState<ExtractedDeck | null>(null);
  const [metrics, setMetrics] = useState<SlideMetric[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allowed = eventTypes.find((item) => item.id === eventType)?.allowed_roles ?? [];
  const duration = Number(minutes);
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= 15;
  const ready = eventType && role && theme && durationValid && file;

  function chooseEventType(id: string) {
    setEventType(id);
    const choices = eventTypes.find((item) => item.id === id)?.allowed_roles ?? [];
    setRole(choices.length === 1 ? choices[0] : "");
  }

  async function checkDeck(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    try {
      // PDF diperiksa dulu di browser agar file yang salah tidak memakai kuota sesi.
      const extracted = await extractDeck(file, referenceHeight);
      let id = sessionId;
      if (!id) {
        const session = await postJson<{ id: string }>("/api/v1/sessions", {
          event_type_id: eventType,
          role_id: role,
          theme_id: theme,
          target_duration_sec: duration * 60,
        });
        id = session.id;
        setSessionId(id);
      }
      const review = await postJson<{ slides: SlideMetric[] }>(`/api/v1/sessions/${id}/deck`, {
        file_hash: extracted.fileHash,
        slide_count: extracted.slides.length,
        slides: extracted.slides,
      });
      setDeck(extracted);
      setMetrics(review.slides);
      setStep("review");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Terjadi kesalahan.");
    }
    setBusy(false);
  }

  async function upload(result: Recording) {
    setBusy(true);
    setError(null);
    try {
      const target = await postJson<{ path: string; token: string }>(`/api/v1/sessions/${sessionId}/recordings`, {
        kind: "presentation",
        mime_type: result.mime,
        size_bytes: result.blob.size,
        duration_ms: result.durationMs,
      });
      const { error: uploadError } = await createClient()
        .storage.from("audio")
        .uploadToSignedUrl(target.path, target.token, result.blob, { contentType: result.mime });
      if (uploadError) throw new Error("Unggah rekaman gagal. Coba lagi.");
      setStep("done");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unggah rekaman gagal.");
    }
    setBusy(false);
  }

  function finishPresentation(result: Recording) {
    setRecording(result);
    setStream(null);
    setStep("upload");
    void upload(result);
  }

  const locked = sessionId !== null;

  return (
    <div className="flex flex-col gap-5">
      {step === "form" && (
        <form onSubmit={checkDeck} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            Jenis acara
            <select className={field} value={eventType} disabled={locked} onChange={(e) => chooseEventType(e.target.value)} required>
              <option value="">Pilih jenis acara</option>
              {eventTypes.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Role penguji
            <select className={field} value={role} disabled={locked || !eventType} onChange={(e) => setRole(e.target.value)} required>
              <option value="">{eventType ? "Pilih role" : "Pilih jenis acara dulu"}</option>
              {roles.filter((item) => allowed.includes(item.id)).map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Tema
            <select className={field} value={theme} disabled={locked} onChange={(e) => setTheme(e.target.value)} required>
              <option value="">Pilih tema</option>
              {themes.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Durasi latihan (menit, 1–15)
            <input className={field} type="number" inputMode="numeric" min={1} max={15} step={1} value={minutes} disabled={locked} onChange={(e) => setMinutes(e.target.value)} required />
          </label>
          <label className="flex flex-col gap-1">
            Deck (PDF, maksimal 20 MB dan 40 slide)
            <input className={field} type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
          </label>
          <p className="text-sm text-neutral-600">Jangan unggah materi rahasia atau data pribadi.</p>
          <button type="submit" className={primary} disabled={!ready || busy}>
            {busy ? "Memeriksa deck..." : "Periksa deck"}
          </button>
        </form>
      )}

      {step === "review" && deck && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-medium">Hasil pemeriksaan deck</h2>
          <ul className="flex flex-col gap-2">
            {metrics.map((slide) => (
              <li key={slide.slide_no} className="rounded-lg border border-neutral-300 p-3">
                <p className="font-medium">
                  Slide {slide.slide_no}
                  {slide.title ? ` — ${slide.title}` : ""}
                </p>
                <p className="text-sm text-neutral-700">
                  {slide.word_count} kata
                  {slide.min_font_size_pt !== null && `, huruf terkecil ${slide.min_font_size_pt} pt`}
                </p>
                {slide.flags.dense && <p className="text-sm text-amber-800">Perhatian: teks terlalu padat.</p>}
                {slide.flags.small_font && <p className="text-sm text-amber-800">Perhatian: ada huruf terlalu kecil.</p>}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="rounded-lg border border-neutral-400 px-5 py-3" onClick={() => setStep("form")}>
              Ganti deck
            </button>
            <button type="button" className={primary} onClick={() => setStep("mic")}>
              Lanjut tes mikrofon
            </button>
          </div>
        </section>
      )}

      {step === "mic" && (
        <MicTest
          onReady={(ready) => {
            setStream(ready);
            setStep("present");
          }}
        />
      )}

      {step === "present" && deck && stream && (
        <Presenter pdf={deck.pdf} targetSec={duration * 60} stream={stream} onFinish={finishPresentation} />
      )}

      {step === "upload" && (
        <section className="flex flex-col gap-3">
          <p role="status">{busy ? "Mengunggah rekaman..." : "Rekaman belum terunggah."}</p>
          {!busy && recording && (
            <button type="button" className={primary} onClick={() => void upload(recording)}>
              Coba unggah lagi
            </button>
          )}
        </section>
      )}

      {step === "done" && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-medium">Rekaman tersimpan</h2>
          <p>Analisis suara dan tanya jawab sedang dikerjakan pada tahap pengembangan berikutnya.</p>
        </section>
      )}

      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
