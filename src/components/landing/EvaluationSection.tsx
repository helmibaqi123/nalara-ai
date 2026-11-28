"use client";

import { useEffect, useRef } from "react";

import { LandingIcon } from "./LandingIcon";
import styles from "./landing.module.css";

// Tempo adalah informasi, bukan aspek skor. Jeda hanya sebelum menjawab (PRD).
// Nama aspek sama dengan modul-penilaian/rubrik-dan-bobot.json. Tempo bicara hanya info, tidak dinilai.
const calculated = [
  "Kesigapan menjawab",
  "Waktu dan proporsi",
  "Terpaku pada slide",
  "Kata penambal (perkiraan)",
  "Keterbacaan dan keringkasan slide",
];
const assessed = [
  "Ketepatan jawaban",
  "Penguasaan materi",
  "Cara menjawab",
  "Struktur dan alur",
  "Bahasa dan sikap",
  "Cakupan materi dan angka",
];

export function EvaluationSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof window.IntersectionObserver === "undefined") return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches || node.getBoundingClientRect().top < window.innerHeight * 0.95) return;

    node.dataset.reveal = "pending";
    const reveal = () => {
      delete node.dataset.reveal;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.14 },
    );

    const onPreference = () => {
      if (media.matches) {
        reveal();
        observer.disconnect();
      }
    };

    observer.observe(node);
    media.addEventListener("change", onPreference);
    node.addEventListener("focusin", reveal);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", onPreference);
      node.removeEventListener("focusin", reveal);
      reveal();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="yang-diukur"
      className={`${styles.container} ${styles.evaluationWrap}`}
      aria-labelledby="judul-penilaian"
    >
      <div className={`${styles.evaluationHeader} ${styles.evalRevealBlock}`}>
        <h2 id="judul-penilaian">
          Bukan sekadar <em>angka.</em>
        </h2>
        <p className={styles.evaluationSubtitle}>Pahami bagaimana setiap latihanmu dievaluasi.</p>
      </div>

      <div className={styles.evaluationSplitGrid}>
        <article
          className={`${styles.evaluationSurface} ${styles.evaluationSurfaceNavy} ${styles.evalRevealBlock}`}
          style={{ transitionDelay: "70ms" }}
        >
          <div className={styles.evaluationSurfaceHead}>
            <span className={styles.evaluationSurfaceIcon} aria-hidden="true">
              <LandingIcon name="report" size={20} />
            </span>
            <h3>Dihitung oleh sistem</h3>
          </div>
          <ul className={styles.evaluationList}>
            {calculated.map((item, index) => (
              <li
                key={item}
                className={styles.evalListItem}
                style={{ transitionDelay: `${140 + index * 48}ms` }}
              >
                <span className={styles.evalBullet} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article
          className={`${styles.evaluationSurface} ${styles.evaluationSurfaceLight} ${styles.evalRevealBlock}`}
          style={{ transitionDelay: "140ms" }}
        >
          <div className={styles.evaluationSurfaceHead}>
            <span className={styles.evaluationSurfaceIcon} aria-hidden="true">
              <LandingIcon name="wave" size={20} />
            </span>
            <h3>Dinilai oleh AI</h3>
          </div>
          <ul className={styles.evaluationList}>
            {assessed.map((item, index) => (
              <li
                key={item}
                className={styles.evalListItem}
                style={{ transitionDelay: `${200 + index * 48}ms` }}
              >
                <span className={styles.evalBullet} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
