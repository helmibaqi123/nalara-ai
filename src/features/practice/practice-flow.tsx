"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import type { PreviousAdvice } from "@/components/types";
import { extractDeck, type ExtractedDeck } from "@/features/deck/extract";
import { ApiError, postJson } from "@/features/practice/api";
import { MicTest } from "@/features/recording/mic-test";
import { Presenter, type Recording, type SlideEvent } from "@/features/recording/presenter";
import type { SlideMetric } from "@/lib/analysis/deck-metrics";
import { createClient } from "@/lib/supabase/browser";

type Option = { id: string; label: string };

/** Latihan yang diulang: pengaturannya terkunci, hanya deck yang dipilih lagi. */
export type RepeatSource = {
  practiceId: string;
  name: string;
  eventTypeId: string;
  roleId: string;
  themeId: string;
  minutes: number;
  previous: PreviousAdvice | null;
};

type Props = {
  eventTypes: (Option & { allowed_roles: string[] })[];
  roles: Option[];
  themes: Option[];
  referenceHeight: number;
  repeat?: RepeatSource;
};

function Focus({ previous }: { previous: PreviousAdvice }) {
  return (
    <section aria-label="Saran dari percobaan sebelumnya" className="rounded-lg border border-neutral-300 p-3">
      <p className="font-medium">
        Fokus latihan kali ini (percobaan {previous.attempt_number}, skor {Math.round(previous.total_score)})
      </p>
      {previous.items.length > 0 ? (
        <ol className="list-decimal pl-5 text-sm">
          {previous.items.map((item) => (
            <li key={item.label}>
              <strong>{item.label}.</strong> {item.advice}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm">Tidak ada saran khusus pada percobaan itu.</p>
      )}
    </section>
  );
}

type Step = "form" | "review" | "mic" | "present" | "upload" | "analyze";

type DeckReview = {
  status: "done" | "failed";
  relevance: "sesuai" | "sebagian" | "tidak" | null;
  relevance_reason: string | null;
  slides: SlideMetric[];
  structure_items: { id: string; label: string; pass: boolean; slide_no: number | null; note: string }[];
};

const RELEVANCE_LABEL = { sesuai: "Sesuai", sebagian: "Sebagian sesuai", tidak: "Tidak sesuai" };

// Dibuat oleh scripts/buat-deck-contoh.mjs.
const SAMPLE_DECK = "contoh-deck.pdf";

const field = "rounded-lg border border-neutral-400 bg-white px-3 py-2 disabled:opacity-60";
const primary = "self-start rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-50";
const secondary = "rounded-lg border border-neutral-400 px-5 py-3 disabled:opacity-50";

export function PracticeFlow({ eventTypes, roles, themes, referenceHeight, repeat }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("form");
  const [eventType, setEventType] = useState(repeat?.eventTypeId ?? "");
  const [role, setRole] = useState(repeat?.roleId ?? "");
  const [theme, setTheme] = useState(repeat?.themeId ?? "");
  const [minutes, setMinutes] = useState(repeat ? String(repeat.minutes) : "");
  const [file, setFile] = useState<File | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [deck, setDeck] = useState<ExtractedDeck | null>(null);
  const [review, setReview] = useState<DeckReview | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [uploaded, setUploaded] = useState<{ id: string; events: SlideEvent[]; key: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const deckRequest = useRef<{ hash: string; key: string } | null>(null);

  const allowed = eventTypes.find((item) => item.id === eventType)?.allowed_roles ?? [];
  const duration = Number(minutes);
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= 15;
  const ready = eventType && role && theme && durationValid && file;

  const fail = (cause: unknown, fallback = "Terjadi kesalahan.") =>
    setError(cause instanceof ApiError ? cause : new ApiError(cause instanceof Error ? cause.message : fallback));

  function chooseEventType(id: string) {
    setEventType(id);
    const choices = eventTypes.find((item) => item.id === id)?.allowed_roles ?? [];
    setRole(choices.length === 1 ? choices[0] : "");
  }

  async function loadSampleDeck() {
    setError(null);
    try {
      const response = await fetch(`/${SAMPLE_DECK}`);
      if (!response.ok) throw new ApiError("Deck contoh tidak bisa dimuat.");
      setFile(new File([await response.blob()], SAMPLE_DECK, { type: "application/pdf" }));
    } catch (cause) {
      fail(cause, "Deck contoh tidak bisa dimuat.");
    }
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
        const session = await postJson<{ id: string }>(
          "/api/v1/sessions",
          repeat
            ? { repeat_of: repeat.practiceId }
            : { event_type_id: eventType, role_id: role, theme_id: theme, target_duration_sec: duration * 60 },
        );
        id = session.id;
        setSessionId(id);
      }
      if (deckRequest.current?.hash !== extracted.fileHash) {
        deckRequest.current = { hash: extracted.fileHash, key: crypto.randomUUID() };
      }
      const result = await postJson<DeckReview>(
        `/api/v1/sessions/${id}/deck`,
        { file_hash: extracted.fileHash, slide_count: extracted.slides.length, slides: extracted.slides },
        deckRequest.current.key,
      );
      // Pemeriksaan berikutnya (termasuk setelah AI gagal) dihitung sebagai permintaan baru.
      deckRequest.current = null;
      setDeck(extracted);
      setReview(result);
      setStep("review");
    } catch (cause) {
      fail(cause);
    }
    setBusy(false);
  }

  async function continueFromReview() {
    setError(null);
    if (review?.relevance === "tidak") {
      setBusy(true);
      try {
        await postJson(`/api/v1/sessions/${sessionId}/deck/override`, {});
      } catch (cause) {
        fail(cause);
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    setStep("mic");
  }

  async function analyze(target: { id: string; events: SlideEvent[]; key: string }) {
    setStep("analyze");
    setBusy(true);
    setError(null);
    try {
      await postJson(
        `/api/v1/sessions/${sessionId}/presentation`,
        { recording_id: target.id, slide_events: target.events },
        target.key,
      );
      // Tanya jawab dan laporan ada di halaman sesi; tetap "sibuk" sampai berpindah.
      router.push(`/sesi/${sessionId}`);
      return;
    } catch (cause) {
      fail(cause);
    }
    setBusy(false);
  }

  async function upload(result: Recording) {
    setBusy(true);
    setError(null);
    try {
      const target = await postJson<{ recording_id: string; path: string; token: string }>(
        `/api/v1/sessions/${sessionId}/recordings`,
        { kind: "presentation", mime_type: result.mime, size_bytes: result.blob.size, duration_ms: result.durationMs },
      );
      const { error: uploadError } = await createClient()
        .storage.from("audio")
        .uploadToSignedUrl(target.path, target.token, result.blob, { contentType: result.mime });
      if (uploadError) throw new ApiError("Unggah rekaman gagal. Coba lagi.");

      const next = { id: target.recording_id, events: result.slideEvents, key: crypto.randomUUID() };
      setUploaded(next);
      await analyze(next);
      return;
    } catch (cause) {
      fail(cause, "Unggah rekaman gagal.");
    }
    setBusy(false);
  }

  function finishPresentation(result: Recording) {
    setStream(null);
    if (result.durationMs < 1000) {
      setError(new ApiError("Rekaman terlalu singkat. Rekam ulang."));
      setStep("mic");
      return;
    }
    setRecording(result);
    setStep("upload");
    void upload(result);
  }

  function recordAgain() {
    setError(null);
    setUploaded(null);
    setStep("mic");
  }

  const locked = sessionId !== null || repeat !== undefined;

  return (
    <div className="flex flex-col gap-5 break-words">
      {repeat &&(step === "form" || step === "mic") && (
        <>
          <p>
            Mengulang <strong>{repeat.name}</strong>. Pengaturannya sama; unggah deck (boleh yang sudah diperbaiki).{" "}
            <Link href="/latihan" className="underline">Buat latihan baru</Link> bila ingin pengaturan lain.
          </p>
          {repeat.previous && <Focus previous={repeat.previous} />}
        </>
      )}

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
            <input className={field} type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required={!file} />
          </label>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <button type="button" className="rounded-lg border border-neutral-400 px-4 py-2" onClick={() => void loadSampleDeck()}>
              Pakai deck contoh
            </button>
            <a href={`/${SAMPLE_DECK}`} download className="py-2 underline">Unduh deck contoh</a>
          </div>
          {file?.name === SAMPLE_DECK && (
            <p role="status" className="text-sm">
              Deck contoh dipilih (data karangan). Cocok dicoba dengan Lomba, Juri lomba, tema Teknik.
            </p>
          )}
          <p className="text-sm text-neutral-600">Jangan unggah materi rahasia atau data pribadi.</p>
          <button type="submit" className={primary} disabled={!ready || busy}>
            {busy ? "Memeriksa deck..." : "Periksa deck"}
          </button>
        </form>
      )}

      {step === "review" && deck && review && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-medium">Hasil pemeriksaan deck</h2>

          {review.relevance ? (
            <div role="status" className="rounded-lg border border-neutral-300 p-3">
              <p className="font-medium">Kesesuaian deck: {RELEVANCE_LABEL[review.relevance]}</p>
              <p className="text-sm text-neutral-700">{review.relevance_reason}</p>
            </div>
          ) : (
            <p role="status">Penilaian AI untuk deck belum tersedia. Kamu tetap bisa lanjut.</p>
          )}

          {review.structure_items.length > 0 && (
            <div>
              <h3 className="font-medium">Susunan deck</h3>
              <ul className="list-disc pl-5 text-sm">
                {review.structure_items.map((item) => (
                  <li key={item.id}>
                    {item.label}:{" "}
                    {item.id === "sections_ordered"
                      ? item.pass ? "runtut" : "perlu dirapikan"
                      : item.pass ? `ada${item.slide_no ? ` (slide ${item.slide_no})` : ""}` : "tidak terbaca"}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <ul className="flex flex-col gap-2">
            {review.slides.map((slide) => (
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
            <button type="button" className={secondary} disabled={busy} onClick={() => setStep("form")}>
              Ganti deck
            </button>
            <button type="button" className={primary} disabled={busy} onClick={() => void continueFromReview()}>
              {review.relevance === "tidak" ? "Tetap lanjut" : "Lanjut tes mikrofon"}
            </button>
          </div>
        </section>
      )}

      {step === "mic" && (
        <MicTest
          onReady={(next) => {
            setError(null);
            setStream(next);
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

      {step === "analyze" && (
        <section className="flex flex-col gap-3">
          <p role="status">
            {busy
              ? "Menganalisis presentasimu. Bisa memakan waktu sekitar satu menit; jangan tutup halaman ini."
              : "Analisis belum selesai."}
          </p>
          {!busy && uploaded && (
            <div className="flex flex-wrap gap-3">
              {error?.code !== "AUDIO_MISSING" && (
                <button type="button" className={primary} onClick={() => void analyze(uploaded)}>
                  Coba analisis lagi
                </button>
              )}
              <button type="button" className={secondary} onClick={recordAgain}>
                Rekam ulang
              </button>
            </div>
          )}
        </section>
      )}

      {error && (
        <p role="alert" className="text-red-700">
          {error.message}
        </p>
      )}
    </div>
  );
}
