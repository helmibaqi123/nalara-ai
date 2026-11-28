"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";

import { StageShowcase, type StageId } from "./StageShowcases";
import styles from "./landing.module.css";

const AUTOPLAY_INTERVAL_MS = 7000;

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

const getReducedMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServerSnapshot = () => false;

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
    ariaLabel: "Pratinjau tahap 01: pemindaian dan pemeriksaan deck PDF",
  },
  {
    id: "presentasi",
    number: "02",
    title: "Mulai presentasi",
    description: "Presentasikan slide demi slide dengan suara sesuai batas waktu pilihanmu.",
    ariaLabel: "Pratinjau tahap 02: ruang presentasi dan perekaman suara",
  },
  {
    id: "tanya-jawab",
    number: "03",
    title: "Hadapi pengujimu",
    description: "Jawab pertanyaan lisan dari penguji AI yang menyesuaikan isi presentasimu.",
    ariaLabel: "Pratinjau tahap 03: interaksi suara dan tanya jawab dengan penguji AI",
  },
  {
    id: "hasil",
    number: "04",
    title: "Pahami hasilnya",
    description: "Lihat skor keseluruhan beserta bukti ucapan dan saran perbaikannya.",
    ariaLabel: "Pratinjau tahap 04: ringkasan skor evaluasi dan rekomendasi",
  },
];

export function PracticeJourneyShowcase({ heading }: { heading?: ReactNode } = {}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageRunKey, setStageRunKey] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inViewport, setInViewport] = useState(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const stepButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timerStateRef = useRef({ index: 0, runKey: 0, remainingMs: AUTOPLAY_INTERVAL_MS });

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof window.IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setInViewport(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const isAutoplayPaused = hovered || focused || !inViewport || prefersReducedMotion;
  const animationsPaused = !inViewport || prefersReducedMotion;

  useEffect(() => {
    const current = timerStateRef.current;
    if (current.index !== activeIndex || current.runKey !== stageRunKey) {
      timerStateRef.current = { index: activeIndex, runKey: stageRunKey, remainingMs: AUTOPLAY_INTERVAL_MS };
    }

    if (isAutoplayPaused) return;

    const startedAt = performance.now();
    const waitMs = Math.max(0, timerStateRef.current.remainingMs);
    let fired = false;

    const timer = window.setTimeout(() => {
      fired = true;
      timerStateRef.current.remainingMs = AUTOPLAY_INTERVAL_MS;
      setActiveIndex((prev) => (prev + 1) % STAGES.length);
      setStageRunKey((prev) => prev + 1);
    }, waitMs);

    return () => {
      window.clearTimeout(timer);
      if (!fired) {
        const elapsed = performance.now() - startedAt;
        timerStateRef.current.remainingMs = Math.max(0, timerStateRef.current.remainingMs - elapsed);
      }
    };
  }, [activeIndex, stageRunKey, isAutoplayPaused]);

  const selectStage = (index: number) => {
    setActiveIndex(index);
    setStageRunKey((prev) => prev + 1);
  };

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
      selectStage(nextIndex);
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
      {heading}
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
                onClick={() => selectStage(index)}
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
                        key={`${stage.id}-${stageRunKey}`}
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
        className={styles.showcaseViewport}
        role="region"
        aria-label={activeStage.ariaLabel}
        aria-live="polite"
        data-paused={animationsPaused ? "true" : "false"}
      >
        <div className={styles.showcaseDotBackdrop} aria-hidden="true" />
        <div key={`${activeStage.id}-${stageRunKey}`} className={styles.showcaseStageHost}>
          <StageShowcase
            stageId={activeStage.id}
            inViewport={inViewport}
            reducedMotion={prefersReducedMotion}
          />
        </div>
      </div>
    </div>
  );
}
