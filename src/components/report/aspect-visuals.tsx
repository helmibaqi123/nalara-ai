"use client";

import { EditorialAccordion } from "@/components/report/accordion";
import { formatClock } from "@/components/report/presentation-metrics";
import type { AspectScore, Evidence } from "@/components/types";

const percent = (value: number) => `${Number((value * 100).toFixed(1))}%`;

function evidencePrefix(item: Evidence): string {
  return [item.slide_no ? `Slide ${item.slide_no}` : null, item.at_ms != null ? formatClock(item.at_ms) : null]
    .filter(Boolean)
    .join(" · ");
}

/** Parsing aman untuk jeda kesigapan dari bukti backend: "Pertanyaan 1: mulai bicara setelah 2.4 detik." */
function parseLatencies(evidence: Evidence[]): { question: string; sec: number }[] {
  return evidence.flatMap((item) => {
    const match = item.text.match(/^(Pertanyaan \d+):\s*mulai bicara setelah ([\d.]+) detik/i);
    if (!match) return [];
    const sec = Number(match[2]);
    return Number.isFinite(sec) ? [{ question: match[1], sec }] : [];
  });
}

/** Parsing aman durasi vs target dari bukti backend: "Durasi 0:54 dari target 1:00." */
function parseDurationComparison(evidence: Evidence[]): { actualLabel: string; targetLabel: string; actualSec: number; targetSec: number } | null {
  for (const item of evidence) {
    const match = item.text.match(/Durasi (\d+):(\d{2}) dari target (\d+):(\d{2})/i);
    if (!match) continue;
    const actualSec = Number(match[1]) * 60 + Number(match[2]);
    const targetSec = Number(match[3]) * 60 + Number(match[4]);
    if (targetSec > 0) {
      return {
        actualLabel: `${match[1]}:${match[2]}`,
        targetLabel: `${match[3]}:${match[4]}`,
        actualSec,
        targetSec,
      };
    }
  }
  return null;
}

/** Parsing aman penghitung kata penambal: "12 kata penambal (3.2 per menit)..." */
function parseFillerMetric(evidence: Evidence[]): { count: string; perMin: string } | null {
  for (const item of evidence) {
    const match = item.text.match(/^(\d+)\s+kata penambal\s+\(([\d.]+)\s+per menit\)/i);
    if (match) return { count: match[1], perMin: match[2] };
  }
  return null;
}

/** Parsing status butir struktur dari bukti backend tanpa menambah butir baru. */
function parseStructureChecklist(evidence: Evidence[]): { label: string; ok: boolean; detail: string }[] {
  return evidence.map((item) => {
    const missing =
      item.text.includes("belum terlihat") ||
      item.text.includes("tidak terbaca") ||
      item.text.includes("perlu dirapikan");
    const colonIdx = item.text.indexOf(":");
    const label = colonIdx > 0 ? item.text.slice(0, colonIdx).trim() : item.text;
    const detail = colonIdx > 0 ? item.text.slice(colonIdx + 1).trim() : "";
    return { label, ok: !missing, detail };
  });
}

/** Visualisasi spesifik sesuai jenis data tiap aspek (tanpa bar seragam di setiap baris). */
function AspectVisual({ aspect }: { aspect: AspectScore }) {
  if (aspect.score === null) {
    return <p className="text-xs font-medium text-muted">Data belum mencukupi untuk pengukuran aspek ini.</p>;
  }

  // 1. Kesigapan: bar perbandingan waktu jeda sebelum menjawab (skala rubrik 5 dtk penuh, 15 dtk nol)
  if (aspect.aspect_id === "kesigapan") {
    const latencies = parseLatencies(aspect.evidence);
    if (latencies.length > 0) {
      const MAX_SEC = 15;
      const FULL_SEC = 5;
      return (
        <div className="flex flex-col gap-2">
          {latencies.map((item) => {
            const widthPct = Math.min(100, (item.sec / MAX_SEC) * 100);
            const slow = item.sec > FULL_SEC;
            return (
              <div key={item.question} className="grid grid-cols-[5.5rem_minmax(0,1fr)_3.75rem] items-center gap-2.5 text-xs">
                <span className="truncate font-medium text-muted">{item.question}</span>
                <span className="relative block h-1.5 rounded-full bg-[#E6E0D3]">
                  <span
                    className={`block h-full rounded-full ${slow ? "bg-rust" : "bg-navy"}`}
                    style={{ width: `${Math.max(4, widthPct)}%` }}
                  />
                  <span
                    aria-hidden="true"
                    title="Batas ideal 5 detik"
                    className="absolute -top-1 h-3.5 w-px bg-ink/40"
                    style={{ left: `${(FULL_SEC / MAX_SEC) * 100}%` }}
                  />
                </span>
                <span className={`text-right font-semibold tabular-nums ${slow ? "text-rust" : "text-ink"}`}>
                  {item.sec.toFixed(1)} dtk
                </span>
              </div>
            );
          })}
          <p className="text-[11px] text-muted">Penanda vertikal: jeda penuh 5 detik</p>
        </div>
      );
    }
  }

  // 2. Waktu dan proporsi: penanda durasi terhadap target
  if (aspect.aspect_id === "waktu_proporsi") {
    const dur = parseDurationComparison(aspect.evidence);
    if (dur) {
      const span = Math.max(dur.targetSec * 1.5, dur.actualSec, 1);
      const actualPct = Math.min(100, (dur.actualSec / span) * 100);
      const targetPct = Math.min(100, (dur.targetSec / span) * 100);
      return (
        <div className="flex flex-col gap-1.5">
          <div className="relative h-2 rounded-full bg-[#E6E0D3]">
            <span className="block h-full rounded-full bg-navy" style={{ width: `${Math.max(3, actualPct)}%` }} />
            <span
              aria-hidden="true"
              title={`Target ${dur.targetLabel}`}
              className="absolute -top-1 h-4 w-0.5 bg-rust"
              style={{ left: `${targetPct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs tabular-nums">
            <span className="font-semibold text-ink">Aktual {dur.actualLabel}</span>
            <span className="text-muted">Target {dur.targetLabel}</span>
          </div>
        </div>
      );
    }
  }

  // 3. Kata penambal: penghitung numerik ringkas, bukan progress bar
  if (aspect.aspect_id === "kata_penambal") {
    const filler = parseFillerMetric(aspect.evidence);
    if (filler) {
      return (
        <div className="flex items-baseline gap-2.5 text-sm">
          <span className="font-display text-lg font-extrabold tabular-nums text-ink">{filler.count} kata</span>
          <span className="text-muted">· {filler.perMin} per menit</span>
        </div>
      );
    }
  }

  // 4. Struktur dan alur: checklist titik ringkas dari bukti aktual
  if (aspect.aspect_id === "struktur_alur" && aspect.evidence.length > 0) {
    const items = parseStructureChecklist(aspect.evidence);
    return (
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {items.map((item, idx) => (
          <li key={idx} className="inline-flex items-center gap-1.5 text-xs text-ink">
            <span
              aria-hidden="true"
              className={`inline-block size-2 rounded-full ${item.ok ? "bg-navy" : "border-[1.5px] border-rust bg-transparent"}`}
            />
            <span className={item.ok ? "font-medium" : "font-medium text-rust"}>{item.label}</span>
          </li>
        ))}
      </ul>
    );
  }

  // 5. Terpaku pada slide / Keterbacaan slide: ringkasan referensi slide inline
  if ((aspect.aspect_id === "terpaku_slide" || aspect.aspect_id === "keterbacaan_slide") && aspect.evidence.length > 0) {
    const slides = aspect.evidence.map((e) => e.slide_no).filter((n): n is number => n != null);
    if (slides.length > 0) {
      return (
        <p className="text-xs text-muted">
          Perlu dicek pada{" "}
          <span className="font-semibold text-ink">
            {slides.length === 1 ? `Slide ${slides[0]}` : `Slide ${slides.join(", ")}`}
          </span>
        </p>
      );
    }
  }

  // Default bersih untuk aspek kualitatif lain: indikator proporsi tipis
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="block h-1.5 flex-1 overflow-hidden rounded-full bg-[#E6E0D3]">
        <span
          className="block h-full rounded-full bg-navy"
          style={{ width: `${Math.min(100, Math.max(0, aspect.score))}%` }}
        />
      </span>
    </div>
  );
}

/** Baris editorial satu aspek beserta akordeon bukti evaluasi yang dapat dibuka. */
export function EditorialAspectRow({ aspect }: { aspect: AspectScore }) {
  const estimate = aspect.is_estimate && !aspect.label.includes("perkiraan");
  const hasEvidence = aspect.evidence.length > 0;

  return (
    <li id={`aspek-${aspect.aspect_id}`} className="scroll-mt-24 py-5 first:pt-2 last:pb-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-3 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_5.5rem] sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h4 className="text-base font-bold text-ink">{aspect.label}</h4>
            {estimate && <span className="text-xs font-medium text-muted">· perkiraan</span>}
          </div>
          <p className="mt-0.5 text-xs font-medium text-muted">Bobot {percent(aspect.weight)}</p>
        </div>

        <div className="col-span-2 min-w-0 sm:col-span-1">
          <AspectVisual aspect={aspect} />
        </div>

        <div className="row-start-1 col-start-2 text-right sm:row-auto sm:col-auto">
          {aspect.score === null ? (
            <span className="text-xs font-semibold text-muted">Tidak terukur</span>
          ) : (
            <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums text-ink sm:text-[1.75rem]">
              {Math.round(aspect.score)}
            </span>
          )}
        </div>
      </div>

      {hasEvidence && (
        <EditorialAccordion
          className="mt-2.5"
          triggerClassName="min-h-8 w-auto text-xs font-semibold text-navy hover:text-navy-deep"
          summary={<span>Lihat bukti ({aspect.evidence.length})</span>}
          panelClassName="pt-2.5"
        >
          <ul className="flex flex-col gap-2 border-l-2 border-navy/25 pl-3.5">
            {aspect.evidence.map((item, idx) => {
              const prefix = evidencePrefix(item);
              return (
                <li key={idx} className="text-sm leading-relaxed break-words text-ink">
                  {prefix && <span className="font-semibold text-rust">{prefix} · </span>}
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </EditorialAccordion>
      )}
    </li>
  );
}
