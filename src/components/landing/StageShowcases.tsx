"use client";

import { useEffect, useRef, useState } from "react";

import { LandingIcon } from "./LandingIcon";
import styles from "./landing.module.css";

export type StageId = "siapkan" | "presentasi" | "tanya-jawab" | "hasil";

interface ShowcaseProps {
  inViewport: boolean;
  reducedMotion: boolean;
}

const SLIDE_BARS_03 = [82, 58, 90] as const;
const SLIDE_BARS_04 = [48, 76, 62, 94] as const;

const PRESENT_WAVE_BARS = [
  { h: 34, dur: 760, delay: 0 },
  { h: 68, dur: 920, delay: 110 },
  { h: 92, dur: 690, delay: 240 },
  { h: 52, dur: 840, delay: 60 },
  { h: 80, dur: 990, delay: 190 },
  { h: 42, dur: 740, delay: 310 },
  { h: 88, dur: 880, delay: 140 },
  { h: 60, dur: 790, delay: 270 },
  { h: 96, dur: 950, delay: 80 },
  { h: 46, dur: 710, delay: 210 },
  { h: 72, dur: 860, delay: 40 },
  { h: 38, dur: 810, delay: 170 },
] as const;

const VOICE_LEFT_BARS = [
  { h: 32, dur: 820, delay: 180 },
  { h: 56, dur: 700, delay: 90 },
  { h: 84, dur: 910, delay: 240 },
  { h: 48, dur: 760, delay: 40 },
  { h: 92, dur: 870, delay: 140 },
  { h: 64, dur: 790, delay: 290 },
] as const;

const VOICE_RIGHT_BARS = [
  { h: 62, dur: 810, delay: 120 },
  { h: 94, dur: 730, delay: 220 },
  { h: 50, dur: 880, delay: 60 },
  { h: 82, dur: 770, delay: 260 },
  { h: 58, dur: 920, delay: 150 },
  { h: 34, dur: 790, delay: 30 },
] as const;

const AUDIT_CHECKS = [
  { label: "Kepadatan teks", detail: "11/12 aman", delayMs: 1450 },
  { label: "Ukuran huruf", detail: "Min. 18 pt", delayMs: 2250 },
  { label: "Struktur materi", detail: "Alur logis sesuai", delayMs: 3050 },
] as const;

const REPORT_ASPECTS = [
  { id: "tanya_jawab", label: "Tanya jawab", score: 84, delayMs: 140 },
  { id: "penyampaian", label: "Penyampaian", score: 86, delayMs: 260 },
  { id: "slide", label: "Kepadatan slide", score: 91, delayMs: 380 },
] as const;

const TOTAL_SCORE_TARGET = 86;
const SCORE_REVEAL_MS = 1150;
const RECOMMENDATION_DELAY_MS = 1280;

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatPaddedClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** Tahap 01 — Document Scanning: PDF viewer berlapis upload card, garis pindai, dan panel checklist deck. */
function DocumentScanningShowcase({ inViewport, reducedMotion }: ShowcaseProps) {
  const [uploadDone, setUploadDone] = useState(reducedMotion);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (reducedMotion || uploadDone || !inViewport) return;
    const waitMs = Math.max(0, 1300 - elapsedRef.current);
    const startedAt = performance.now();
    const timer = window.setTimeout(() => setUploadDone(true), waitMs);
    return () => {
      window.clearTimeout(timer);
      elapsedRef.current += performance.now() - startedAt;
    };
  }, [inViewport, reducedMotion, uploadDone]);

  return (
    <div className={styles.stageScene}>
      {/* Lapisan tengah: miniatur PDF viewer dengan thumbnail rail & pratinjau slide */}
      <div className={`${styles.pdfWindow} ${styles.stageFloatIn}`}>
        <div className={styles.pdfChrome}>
          <div className={styles.pdfChromeLeft}>
            <span className={styles.pdfChromeDots} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className={styles.pdfFilename}>proposal-sidang.pdf</span>
          </div>
          <span className={styles.pdfPageBadge}>Slide 02 / 12</span>
        </div>

        <div className={styles.pdfBody}>
          <div className={styles.pdfThumbRail} aria-hidden="true">
            <div className={styles.pdfThumb}>
              <span className={styles.thumbBarLong} />
              <span className={styles.thumbBarShort} />
            </div>
            <div className={`${styles.pdfThumb} ${styles.pdfThumbActive}`}>
              <span className={styles.thumbBarAccent} />
              <span className={styles.thumbBarLong} />
              <span className={styles.thumbChartMini}>
                <span style={{ height: "45%" }} />
                <span style={{ height: "80%" }} />
                <span style={{ height: "62%" }} />
              </span>
            </div>
            <div className={styles.pdfThumb}>
              <span className={styles.thumbBarLong} />
              <span className={styles.thumbBarMid} />
            </div>
          </div>

          <div className={styles.pdfSlideCanvas}>
            <span className={styles.pdfSlideTag}>BAB III · METODE</span>
            <h3 className={styles.pdfSlideHeading}>Alur Pengumpulan &amp; Uji Data</h3>

            <div className={styles.pdfSlideDiagram} aria-hidden="true">
              <div className={styles.pdfFlowStep}>
                <span className={styles.pdfFlowDot} />
                <span>Sampel n=32</span>
              </div>
              <span className={styles.pdfFlowArrow} />
              <div className={styles.pdfFlowStep}>
                <span className={styles.pdfFlowDot} />
                <span>Uji-t berpasangan</span>
              </div>
            </div>

            <div className={styles.pdfSlideLines} aria-hidden="true">
              <span />
              <span />
            </div>

            {!reducedMotion && <span className={styles.scanBeam} aria-hidden="true" />}
          </div>
        </div>
      </div>

      {/* Lapisan mengambang kiri atas: progres unggah PDF */}
      <div className={styles.floatUploadCard}>
        <div className={styles.floatUploadTop}>
          <span className={styles.floatFileChip} aria-hidden="true">
            <LandingIcon name="file" size={14} />
          </span>
          <div className={styles.floatUploadMeta}>
            <strong>proposal-sidang.pdf</strong>
            <span>2,4 MB · 12 slide</span>
          </div>
          <span className={styles.floatUploadStatus} data-done={uploadDone ? "true" : "false"}>
            {uploadDone ? (
              <>
                <LandingIcon name="check" size={12} />
                Siap
              </>
            ) : (
              "Unggah…"
            )}
          </span>
        </div>
        <div className={styles.floatUploadTrack} aria-hidden="true">
          <span className={styles.floatUploadFill} />
        </div>
      </div>

      {/* Lapisan mengambang kanan bawah: panel pemeriksaan deck bertahap */}
      <div className={styles.floatAuditCard}>
        <div className={styles.floatAuditHead}>
          <span>Pemeriksaan deck</span>
          <span className={styles.floatAuditCount}>3 / 3 lolos</span>
        </div>
        <ul className={styles.floatAuditList}>
          {AUDIT_CHECKS.map((item) => (
            <li
              key={item.label}
              className={styles.floatAuditItem}
              style={!reducedMotion ? { animationDelay: `${item.delayMs}ms` } : undefined}
            >
              <span className={styles.floatAuditCheck} aria-hidden="true">
                <LandingIcon name="check" size={11} />
              </span>
              <span className={styles.floatAuditLabel}>{item.label}</span>
              <strong className={styles.floatAuditDetail}>{item.detail}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Tahap 02 — Live Presentation: workspace gelap, transisi slide, waveform, dan timer sinkron. */
function LivePresentationShowcase({ inViewport, reducedMotion }: ShowcaseProps) {
  const [elapsedSec, setElapsedSec] = useState(252);
  const [slideNo, setSlideNo] = useState(3);
  const targetSec = 600;

  useEffect(() => {
    if (reducedMotion || !inViewport) return;
    const ticker = window.setInterval(() => {
      setElapsedSec((prev) => (prev + 1 <= targetSec ? prev + 1 : 252));
    }, 1000);
    return () => window.clearInterval(ticker);
  }, [inViewport, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !inViewport) return;
    const slideSwitcher = window.setInterval(() => {
      setSlideNo((prev) => (prev === 3 ? 4 : 3));
    }, 2650);
    return () => window.clearInterval(slideSwitcher);
  }, [inViewport, reducedMotion]);

  const progressPct = Math.min(100, (elapsedSec / targetSec) * 100);

  return (
    <div className={styles.stageScene}>
      {/* Lapisan utama: presentation workspace berlatar navy gelap */}
      <div className={`${styles.darkWorkspace} ${styles.stageFloatIn}`}>
        <div className={styles.workspaceTopBar}>
          <span className={styles.workspaceSlidePill}>Slide 0{slideNo} / 12</span>
          <span className={styles.workspaceRecBadge}>
            <span className={styles.workspaceRecDot} aria-hidden="true" />
            Merekam
          </span>
        </div>

        <div className={styles.workspaceSlideStage}>
          <div
            className={styles.workspaceSlide}
            data-visible={slideNo === 3 ? "true" : "false"}
            data-direction="prev"
          >
            <span className={styles.workspaceSlideEyebrow}>03 · RUMUSAN MASALAH</span>
            <h3 className={styles.workspaceSlideTitle}>Kesenjangan Evaluasi Latihan Lisan</h3>
            <div className={styles.workspaceBarsRow} aria-hidden="true">
              {SLIDE_BARS_03.map((width, idx) => (
                <span key={idx} className={styles.workspaceContentLine} style={{ width: `${width}%` }} />
              ))}
            </div>
          </div>

          <div
            className={styles.workspaceSlide}
            data-visible={slideNo === 4 ? "true" : "false"}
            data-direction="next"
          >
            <span className={styles.workspaceSlideEyebrow}>04 · METODE PENELITIAN</span>
            <h3 className={styles.workspaceSlideTitle}>Metode &amp; Alur Pengumpulan Data</h3>
            <div className={styles.workspaceMiniChart} aria-hidden="true">
              {SLIDE_BARS_04.map((height, idx) => (
                <span
                  key={idx}
                  className={styles.workspaceChartCol}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.workspaceFooterBar} aria-hidden="true">
          <div className={styles.workspaceNavDots}>
            {[1, 2, 3, 4].map((dot) => (
              <span key={dot} data-current={dot === slideNo ? "true" : "false"} />
            ))}
          </div>
          <span className={styles.workspaceSlideHint}>Tekan lanjut ke slide 0{slideNo === 3 ? 4 : 5}</span>
        </div>
      </div>

      {/* Lapisan mengambang kanan atas: timer dengan angka & progres sinkron */}
      <div className={styles.floatTimerCard}>
        <div className={styles.floatTimerTop}>
          <span className={styles.floatTimerLabel}>Waktu berjalan</span>
          <strong className={styles.floatTimerDigits}>
            {formatPaddedClock(elapsedSec)}
            <span> / 10:00</span>
          </strong>
        </div>
        <div className={styles.floatTimerTrack} aria-hidden="true">
          <span className={styles.floatTimerFill} style={{ width: `${progressPct.toFixed(1)}%` }} />
        </div>
      </div>

      {/* Lapisan mengambang kiri bawah: audio waveform alami */}
      <div className={styles.floatWaveCard}>
        <span className={styles.floatWaveMicChip} aria-hidden="true">
          <LandingIcon name="mic" size={14} />
        </span>
        <div className={styles.floatWaveBody}>
          <span className={styles.floatWaveTitle}>Suara tertangkap</span>
          <div className={styles.waveRow} aria-hidden="true">
            {PRESENT_WAVE_BARS.map((bar, idx) => (
              <span
                key={idx}
                className={styles.waveBar}
                style={{
                  height: `${bar.h}%`,
                  animationDuration: `${bar.dur}ms`,
                  animationDelay: `-${bar.delay}ms`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Tahap 03 — AI Voice Interaction: kartu pertanyaan penguji, referensi slide, dan mic ripple fokus bawah. */
function VoiceInteractionShowcase({ inViewport, reducedMotion }: ShowcaseProps) {
  const [answerSec, setAnswerSec] = useState(24);

  useEffect(() => {
    if (reducedMotion || !inViewport) return;
    const ticker = window.setInterval(() => {
      setAnswerSec((prev) => (prev < 115 ? prev + 1 : 24));
    }, 1000);
    return () => window.clearInterval(ticker);
  }, [inViewport, reducedMotion]);

  return (
    <div className={styles.stageSceneVoice}>
      {/* Lapisan konteks kanan atas: referensi slide mini */}
      <div className={styles.floatSlideRefChip}>
        <span className={styles.floatSlideRefThumb} aria-hidden="true">
          <span />
          <span />
        </span>
        <span>Merujuk Slide 4</span>
      </div>

      {/* Lapisan utama atas: kartu pertanyaan penguji AI */}
      <div className={`${styles.voiceQuestionCard} ${styles.stageFloatIn}`}>
        <div className={styles.voiceExaminerRow}>
          <span className={styles.voiceExaminerBadge} aria-hidden="true">
            <LandingIcon name="academic" size={17} />
          </span>
          <div className={styles.voiceExaminerMeta}>
            <strong>Dosen penguji</strong>
            <span>Pertanyaan 2 dari 4</span>
          </div>
          <span className={styles.voiceListeningState}>
            <span className={styles.voiceListeningDot} aria-hidden="true" />
            Menunggu jawaban
          </span>
        </div>

        <blockquote className={styles.voiceQuestionQuote}>
          “Mengapa Saudara memilih uji-t berpasangan dibanding ANOVA pada tahap evaluasi ini?”
        </blockquote>
      </div>

      {/* Fokus visual bawah tengah: mikrofon dengan circular ripple, pulse, waveform & timer menjawab */}
      <div className={styles.voiceMicHub}>
        <div className={styles.voiceInteractionRow}>
          <div className={styles.voiceWaveCluster} aria-hidden="true">
            {VOICE_LEFT_BARS.map((bar, idx) => (
              <span
                key={idx}
                className={styles.voiceWaveBar}
                style={{
                  height: `${bar.h}%`,
                  animationDuration: `${bar.dur}ms`,
                  animationDelay: `-${bar.delay}ms`,
                }}
              />
            ))}
          </div>

          <div className={styles.micBeacon}>
            {!reducedMotion && (
              <>
                <span className={styles.micRipple} style={{ animationDelay: "0s" }} aria-hidden="true" />
                <span className={styles.micRipple} style={{ animationDelay: "0.75s" }} aria-hidden="true" />
                <span className={styles.micRipple} style={{ animationDelay: "1.5s" }} aria-hidden="true" />
              </>
            )}
            <span className={styles.micCoreButton} aria-hidden="true">
              <LandingIcon name="mic" size={22} />
            </span>
          </div>

          <div className={styles.voiceWaveCluster} aria-hidden="true">
            {VOICE_RIGHT_BARS.map((bar, idx) => (
              <span
                key={idx}
                className={styles.voiceWaveBar}
                style={{
                  height: `${bar.h}%`,
                  animationDuration: `${bar.dur}ms`,
                  animationDelay: `-${bar.delay}ms`,
                }}
              />
            ))}
          </div>
        </div>

        <div className={styles.floatAnswerTimer}>
          <span className={styles.floatAnswerDot} aria-hidden="true" />
          <span className={styles.floatAnswerLabel}>Menjawab</span>
          <strong className={styles.floatAnswerDigits}>{formatClock(answerSec)}</strong>
          <span className={styles.floatAnswerLimit}>/ 2:00</span>
        </div>
      </div>
    </div>
  );
}

/** Tahap 04 — Evaluation Reveal: dial skor radial count-up, bar aspek bertahap, lalu rekomendasi butter yellow. */
function EvaluationRevealShowcase({ inViewport, reducedMotion }: ShowcaseProps) {
  const [progress, setProgress] = useState(() => (reducedMotion ? 1 : 0));
  const [showAdvice, setShowAdvice] = useState(reducedMotion);
  const elapsedScoreRef = useRef(0);
  const elapsedAdviceRef = useRef(0);

  useEffect(() => {
    if (reducedMotion || !inViewport || progress >= 1) return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      elapsedScoreRef.current += dt;
      const raw = Math.min(1, elapsedScoreRef.current / SCORE_REVEAL_MS);
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(eased);
      if (raw < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inViewport, reducedMotion, progress]);

  useEffect(() => {
    if (reducedMotion || showAdvice || !inViewport) return;
    const waitMs = Math.max(0, RECOMMENDATION_DELAY_MS - elapsedAdviceRef.current);
    const startedAt = performance.now();
    const timer = window.setTimeout(() => setShowAdvice(true), waitMs);
    return () => {
      window.clearTimeout(timer);
      elapsedAdviceRef.current += performance.now() - startedAt;
    };
  }, [inViewport, reducedMotion, showAdvice]);

  const effectiveProgress = reducedMotion ? 1 : progress;
  const shownTotal = Math.round(TOTAL_SCORE_TARGET * effectiveProgress);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - (TOTAL_SCORE_TARGET / 100) * effectiveProgress);
  const dotDeg = TOTAL_SCORE_TARGET * 3.6 * effectiveProgress;

  return (
    <div className={styles.stageScene}>
      <div className={`${styles.reportShowcaseCard} ${styles.stageFloatIn}`}>
        <div className={styles.reportTopRow}>
          <span className={styles.reportEyebrow}>RINGKASAN EVALUASI</span>
          <span className={styles.reportMeta}>Sidang proposal · 12 slide</span>
        </div>

        <div className={styles.reportColumns}>
          {/* Dial skor radial dengan count-up & titik butter */}
          <div className={styles.radialWrap}>
            <div className={styles.radialSvgBox}>
              <svg viewBox="0 0 100 100" className={styles.radialSvg} aria-hidden="true">
                <g transform="rotate(-90 50 50)">
                  <circle cx="50" cy="50" r={radius} fill="none" stroke="#e6e0d3" strokeWidth="6.5" />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="var(--color-navy)"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                  />
                </g>
                {effectiveProgress > 0.02 && (
                  <g style={{ transform: `rotate(${dotDeg}deg)`, transformOrigin: "50px 50px" }}>
                    <circle
                      cx="50"
                      cy="12"
                      r="3.8"
                      fill="var(--color-butter)"
                      stroke="var(--color-navy)"
                      strokeWidth="2"
                    />
                  </g>
                )}
              </svg>

              <div className={styles.radialCenterText}>
                <strong>{shownTotal}</strong>
                <span>/100</span>
              </div>
            </div>
            <span className={styles.radialCaption}>Skor akhir</span>
          </div>

          {/* Rincian skor tiap aspek penilaian */}
          <div className={styles.aspectList}>
            {REPORT_ASPECTS.map((aspect) => {
              const aspectShown = Math.round(aspect.score * effectiveProgress);
              return (
                <div key={aspect.id} className={styles.aspectRow}>
                  <div className={styles.aspectLabelRow}>
                    <span>{aspect.label}</span>
                    <strong>{aspectShown}</strong>
                  </div>
                  <div className={styles.aspectBarTrack} aria-hidden="true">
                    <span
                      className={styles.aspectBarFill}
                      style={{
                        width: `${aspect.score}%`,
                        animationDelay: `${aspect.delayMs}ms`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lapisan mengambang butter yellow muncul setelah skor & aspek selesai */}
      <div
        className={styles.floatRecommendationCard}
        data-revealed={showAdvice || reducedMotion ? "true" : "false"}
      >
        <div className={styles.floatRecommendationHead}>
          <span className={styles.floatRecommendationIcon} aria-hidden="true">
            <LandingIcon name="report" size={14} />
          </span>
          <span>Rekomendasi utama · Menit 02:18</span>
        </div>
        <p>Sebutkan jumlah sampel (n=32) lebih awal saat menjelaskan metode penelitian.</p>
      </div>
    </div>
  );
}

export function StageShowcase({
  stageId,
  inViewport,
  reducedMotion,
}: {
  stageId: StageId;
  inViewport: boolean;
  reducedMotion: boolean;
}) {
  if (stageId === "siapkan") {
    return <DocumentScanningShowcase inViewport={inViewport} reducedMotion={reducedMotion} />;
  }
  if (stageId === "presentasi") {
    return <LivePresentationShowcase inViewport={inViewport} reducedMotion={reducedMotion} />;
  }
  if (stageId === "tanya-jawab") {
    return <VoiceInteractionShowcase inViewport={inViewport} reducedMotion={reducedMotion} />;
  }
  return <EvaluationRevealShowcase inViewport={inViewport} reducedMotion={reducedMotion} />;
}
