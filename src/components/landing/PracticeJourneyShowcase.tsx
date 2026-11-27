"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent } from "react";
import styles from "./landing.module.css";

const AUTOPLAY_INTERVAL_MS = 7000;

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

const getReducedMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServerSnapshot = () => false;

type StageId = "siapkan" | "presentasi" | "tanya-jawab" | "hasil";

interface JourneyStage {
  id: StageId;
  number: string;
  title: string;
  description: string;
  ariaLabel: string;
}

const STAGES: readonly JourneyStage[] = [
  {
    id: "siapkan",
    number: "01",
    title: "Siapkan materimu",
    description: "Unggah deck PDF untuk diperiksa kepadatan teks, ukuran huruf, dan susunannya.",
    ariaLabel: "Pratinjau tahap 01: pemeriksaan deck PDF",
  },
  {
    id: "presentasi",
    number: "02",
    title: "Mulai presentasi",
    description: "Presentasikan slide demi slide dengan suara sesuai batas waktu pilihanmu.",
    ariaLabel: "Pratinjau tahap 02: presentasi dengan perekaman suara",
  },
  {
    id: "tanya-jawab",
    number: "03",
    title: "Hadapi pengujimu",
    description: "Jawab pertanyaan lisan dari penguji AI yang menyesuaikan isi presentasimu.",
    ariaLabel: "Pratinjau tahap 03: tanya jawab lisan dengan penguji AI",
  },
  {
    id: "hasil",
    number: "04",
    title: "Pahami hasilnya",
    description: "Lihat skor keseluruhan beserta bukti ucapan dan saran perbaikannya.",
    ariaLabel: "Pratinjau tahap 04: ringkasan skor dan saran",
  },
];

const WAVE_BARS = [28, 48, 76, 56, 92, 64, 86, 46, 74, 52, 82, 40] as const;

function StagePreviewCard({ stageId }: { stageId: StageId }) {
  if (stageId === "siapkan") {
    return (
      <div className={styles.previewCard}>
        <div className={styles.previewRowBetween}>
          <div>
            <span className={styles.previewEyebrow}>CEK DECK PDF</span>
            <h3 className={styles.previewCardTitle}>proposal-sidang.pdf</h3>
            <p className={styles.previewMuted}>12 slide · Sidang skripsi / TA</p>
          </div>
          <span className={styles.previewStatusOk}>Sesuai</span>
        </div>

        <div className={styles.previewDivider} />

        <div className={styles.previewStatPair}>
          <div>
            <span>Kepadatan slide</span>
            <strong>11 / 12 aman</strong>
          </div>
          <div>
            <span>Ukuran huruf</span>
            <strong>Min. 18 pt</strong>
          </div>
        </div>
      </div>
    );
  }

  if (stageId === "presentasi") {
    return (
      <div className={styles.previewCard}>
        <div className={styles.previewRowBetween}>
          <span className={styles.previewEyebrow}>SLIDE 4 / 12</span>
          <span className={styles.previewRec}>
            <span className={styles.previewRecDot} aria-hidden="true" />
            Merekam
          </span>
        </div>

        <div className={styles.previewSlideBox}>
          <h3 className={styles.previewCardTitle}>Metode &amp; Alur Pengumpulan Data</h3>
          <div className={styles.previewSlideLines} aria-hidden="true">
            <span />
            <span />
          </div>
        </div>

        <div className={styles.previewAudioRow}>
          <strong className={styles.previewTimer}>4:12</strong>
          <div className={styles.previewWaveform} aria-hidden="true">
            {WAVE_BARS.map((height, index) => (
              <span
                key={index}
                className={styles.previewWaveBar}
                style={{ height: `${height}%`, animationDelay: `${index * 95}ms` }}
              />
            ))}
          </div>
          <span className={styles.previewMuted}>dari 10:00</span>
        </div>
      </div>
    );
  }

  if (stageId === "tanya-jawab") {
    return (
      <div className={styles.previewCard}>
        <span className={styles.previewEyebrow}>DOSEN PENGUJI · SLIDE 4</span>
        <blockquote className={styles.previewQuote}>
          “Mengapa Saudara memilih uji-t berpasangan dibanding ANOVA pada tahap evaluasi ini?”
        </blockquote>

        <div className={styles.previewDivider} />

        <div className={styles.previewAudioRow}>
          <span className={styles.previewRec}>
            <span className={styles.previewRecDot} aria-hidden="true" />
            Menjawab
          </span>
          <div className={styles.previewWaveform} aria-hidden="true">
            {WAVE_BARS.map((height, index) => (
              <span
                key={index}
                className={styles.previewWaveBar}
                style={{ height: `${Math.max(30, height - 10)}%`, animationDelay: `${index * 90}ms` }}
              />
            ))}
          </div>
          <span className={styles.previewTimerSmall}>0:24</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.previewCard}>
      <div className={styles.previewScoreHeader}>
        <div className={styles.previewScoreValue}>
          <strong>78</strong>
          <span>/ 100</span>
        </div>
        <div>
          <span className={styles.previewEyebrow}>SKOR KESELURUHAN</span>
          <p className={styles.previewMuted}>Ketepatan jawaban 82 · Cara menjawab 76</p>
        </div>
      </div>

      <div className={styles.previewInsight}>
        <span>Saran · menit 02:18</span>
        <p>Sebutkan jumlah sampel (n=32) lebih awal saat menjelaskan metode penelitian.</p>
      </div>
    </div>
  );
}

export function PracticeJourneyShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const stepButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || !window.IntersectionObserver) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { threshold: 0.25 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const isAutoplayPaused = hovered || focused || !inViewport || prefersReducedMotion;

  useEffect(() => {
    if (isAutoplayPaused) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % STAGES.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isAutoplayPaused]);

  const handleFocusCapture = () => setFocused(true);
  const handleBlurCapture = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  const handleStepKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % STAGES.length;
    else if (event.key === "ArrowUp") nextIndex = (index - 1 + STAGES.length) % STAGES.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = STAGES.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      stepButtonRefs.current[nextIndex]?.focus();
    }
  };

  const activeStage = STAGES[activeIndex];

  return (
    <div
      ref={containerRef}
      className={styles.journeyGrid}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
    >
      <ol className={styles.journeyStepper}>
        {STAGES.map((stage, index) => {
          const isActive = index === activeIndex;
          return (
            <li
              key={stage.id}
              className={styles.journeyStepItem}
              data-active={isActive ? "true" : "false"}
            >
              <button
                ref={(el) => {
                  stepButtonRefs.current[index] = el;
                }}
                type="button"
                className={styles.journeyStepTrigger}
                aria-expanded={isActive}
                aria-controls="journey-preview-panel"
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleStepKeyDown(event, index)}
              >
                <span className={styles.journeyStepNumber}>{stage.number}</span>
                <span className={styles.journeyStepTitle}>{stage.title}</span>
              </button>

              <div className={styles.journeyStepBody} aria-hidden={!isActive}>
                <div className={styles.journeyStepBodyInner}>
                  <p>{stage.description}</p>
                  <div className={styles.journeyProgressTrack} aria-hidden="true">
                    {isActive && (
                      <span
                        key={`${stage.id}-${activeIndex}`}
                        className={styles.journeyProgressFill}
                        data-paused={isAutoplayPaused ? "true" : "false"}
                        style={{ animationDuration: `${AUTOPLAY_INTERVAL_MS}ms` }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div
        id="journey-preview-panel"
        className={styles.journeyPreviewPanel}
        role="region"
        aria-label={activeStage.ariaLabel}
        aria-live="polite"
      >
        <div key={activeStage.id} className={styles.journeyPreviewStage}>
          <StagePreviewCard stageId={activeStage.id} />
        </div>
        <span className={styles.journeyPreviewCaption}>Contoh tampilan, data ilustrasi</span>
      </div>
    </div>
  );
}
