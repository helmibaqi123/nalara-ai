"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { LandingIcon } from "./LandingIcon";
import { ScrollReveal } from "./ScrollReveal";
import styles from "./landing.module.css";

const examiners = [
  { title: "Dosen penguji", icon: "academic", description: "metode dan dasar teori", question: "Mengapa Anda memilih uji-t, bukan ANOVA?" },
  { title: "Juri lomba", icon: "award", description: "inovasi, dampak, bukti", question: "Apa bedanya karya ini dengan yang sudah ada?" },
  { title: "Profesional", icon: "briefcase", description: "penerapan nyata, biaya, risiko", question: "Berapa biaya menjalankan ini di satu kampus?" },
  { title: "Teman sebaya", icon: "people", description: "kejelasan untuk orang awam", question: "Bisa kasih contoh sederhananya?" },
] as const;

const ORBIT_DURATION_MS = 560;
const AUTOPLAY_INTERVAL_MS = 4000;
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 3.6);
const fix4 = (n: number) => Number(n.toFixed(4));

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

const getReducedMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServerSnapshot = () => false;

/** Bungkus sudut ke rentang [-π, π] agar interpolasi selalu lewat lintasan terdekat. */
function wrapAngle(rad: number): number {
  const twoPi = Math.PI * 2;
  let wrapped = (rad + Math.PI) % twoPi;
  if (wrapped < 0) wrapped += twoPi;
  return wrapped - Math.PI;
}

export function ExaminerSection() {
  const [targetStep, setTargetStep] = useState(0);
  const [orbit, setOrbit] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [inViewport, setInViewport] = useState(false);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const orbitRef = useRef(0);
  const dragOriginX = useRef<number | null>(null);
  const dragOriginOrbit = useRef(0);
  const dragDeltaX = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const total = examiners.length;
  const activeIndex = ((targetStep % total) + total) % total;

  useEffect(() => {
    const node = sectionRef.current;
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

  const isAutoplayPaused = isHovered || hasFocus || dragging || !inViewport || prefersReducedMotion;

  function handleFocusCapture(event: FocusEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    let isKeyboardFocus = true;
    try {
      isKeyboardFocus = target.matches(":focus-visible");
    } catch {
      isKeyboardFocus = true;
    }
    if (isKeyboardFocus) {
      setHasFocus(true);
    }
  }

  function handleBlurCapture(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setHasFocus(false);
    }
  }

  function handleKeyDownCapture(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Shift" && event.key !== "Control" && event.key !== "Alt" && event.key !== "Meta") {
      setHasFocus(true);
    }
  }

  useEffect(() => {
    if (isAutoplayPaused) return;
    const timer = window.setTimeout(() => {
      setTargetStep((prev) => prev + 1);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [targetStep, isAutoplayPaused]);

  useEffect(() => {
    if (dragging) return;
    const from = orbitRef.current;
    const to = targetStep;
    if (Math.abs(to - from) < 0.0005) {
      orbitRef.current = to;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      orbitRef.current = to;
      const frame = requestAnimationFrame(() => setOrbit(to));
      return () => cancelAnimationFrame(frame);
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ORBIT_DURATION_MS);
      const next = from + (to - from) * easeOutQuint(t);
      orbitRef.current = next;
      setOrbit(next);
      if (t < 1) frame = requestAnimationFrame(tick);
      else orbitRef.current = to;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [targetStep, dragging]);

  function moveBy(delta: number) {
    setTargetStep((prev) => prev + delta);
  }

  function jumpToCard(index: number) {
    let diff = (index - activeIndex + total) % total;
    if (diff > total / 2) diff -= total;
    setTargetStep((prev) => prev + diff);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveBy(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveBy(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      jumpToCard(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jumpToCard(total - 1);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    dragOriginX.current = event.clientX;
    dragOriginOrbit.current = orbitRef.current;
    dragDeltaX.current = 0;
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (dragOriginX.current === null) return;
    const dx = event.clientX - dragOriginX.current;
    dragDeltaX.current = dx;
    if (!dragging && Math.abs(dx) < 8) return;
    if (!dragging) {
      setDragging(true);
      stageRef.current?.setPointerCapture?.(event.pointerId);
    }
    const dragStep = Math.max(-0.75, Math.min(0.75, -dx / 220));
    const next = dragOriginOrbit.current + dragStep;
    orbitRef.current = next;
    setOrbit(next);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragOriginX.current === null) return;
    const dx = dragDeltaX.current;
    dragOriginX.current = null;
    if (stageRef.current?.hasPointerCapture?.(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(dx) > 36) {
      setTargetStep(Math.round(dragOriginOrbit.current) + (dx < 0 ? 1 : -1));
    } else {
      setTargetStep(Math.round(dragOriginOrbit.current));
    }
  }

  return (
    <section
      ref={sectionRef}
      id="pilih-penguji"
      className={`${styles.container} ${styles.section} ${styles.examinerSection}`}
      aria-labelledby="judul-penguji"
    >
      <ScrollReveal>
        <div className={styles.examinerLayout}>
          <div className={styles.examinerCopy}>
            <h2 id="judul-penguji">
              Beda penguji,
              <br />
              beda cara <em>bertanya.</em>
            </h2>
            <p className={styles.examinerIntro}>Persiapkan dirimu menghadapi berbagai sudut pandang.</p>
          </div>

          <div
            className={styles.examinerCarouselWrap}
            role="region"
            aria-roledescription="carousel"
            aria-label="Pilihan penguji"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocusCapture={handleFocusCapture}
            onBlurCapture={handleBlurCapture}
            onKeyDownCapture={handleKeyDownCapture}
          >
            <div className={styles.examinerViewport}>
              <div
                id="carousel-penguji"
                ref={stageRef}
                className={styles.examinerOrbitStage}
                data-dragging={dragging}
                role="group"
                tabIndex={0}
                aria-label="Kartu penguji. Geser, klik kartu di samping, atau gunakan tombol panah kiri dan kanan."
                onKeyDown={onKeyDown}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
              >
                {examiners.map((examiner, index) => {
                  const angle = wrapAngle(((index - orbit) * Math.PI * 2) / total);
                  const sin = Math.sin(angle);
                  const cos = Math.cos(angle);
                  const depth = (cos + 1) / 2; // 1 = tengah depan, 0.5 = samping, 0 = belakang
                  const drop = (1 - cos) / 2; // 0 = tengah atas, 0.5 = samping, 1 = belakang bawah
                  const scale = fix4(0.74 + 0.26 * depth);
                  const rotate = fix4(sin * 8.5);
                  // Kartu samping (±90°, depth = 0.5) tetap penuh opacity=1 agar kontras teks di atas putih tetap tajam;
                  // pemudaran baru dimulai saat kartu bergerak ke bagian belakang orbit.
                  const opacity = fix4(depth < 0.12 ? 0 : depth >= 0.45 ? 1 : Math.pow((depth - 0.12) / 0.33, 0.55));
                  const zIndex = Math.round(depth * 100);
                  const isFront = Math.abs(angle) < Math.PI / 4;
                  const sideClickable = !isFront && opacity > 0.25;

                  const cardStyle = {
                    zIndex,
                    opacity,
                    transform: `translate3d(calc(var(--orbit-x) * ${fix4(sin)}), calc(var(--orbit-y) * ${fix4(drop)}), 0) rotate(${rotate}deg) scale(${scale})`,
                    pointerEvents: opacity < 0.2 ? "none" : "auto",
                  } as CSSProperties;

                  return (
                    <article
                      key={examiner.title}
                      data-examiner-card=""
                      data-active={isFront}
                      data-side={sideClickable}
                      className={styles.examinerCard}
                      style={cardStyle}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${index + 1} dari ${total}: ${examiner.title}`}
                      aria-hidden={!isFront && opacity < 0.2 ? true : undefined}
                      onClick={
                        sideClickable
                          ? () => {
                              if (Math.abs(dragDeltaX.current) < 8) jumpToCard(index);
                            }
                          : undefined
                      }
                    >
                      <span className={styles.examinerIcon}>
                        <LandingIcon name={examiner.icon} size={22} />
                      </span>
                      <h3>{examiner.title}</h3>
                      <p className={styles.examinerDescription}>{examiner.description}</p>
                      <div className={styles.exampleQuestion}>
                        <blockquote>“{examiner.question}”</blockquote>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className={styles.examinerControls}>
              <button
                type="button"
                className={styles.examinerArrow}
                onClick={() => moveBy(-1)}
                aria-label="Penguji sebelumnya"
                aria-controls="carousel-penguji"
              >
                <LandingIcon name="chevron" size={18} />
              </button>

              <div className={styles.examinerIndicatorGroup}>
                <div className={styles.examinerDots} role="tablist" aria-label="Pilih penguji">
                  {examiners.map((examiner, index) => {
                    const selected = index === activeIndex;
                    return (
                      <button
                        key={examiner.title}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={`Tampilkan ${examiner.title}`}
                        className={styles.examinerDot}
                        data-active={selected}
                        onClick={() => jumpToCard(index)}
                      />
                    );
                  })}
                </div>
                <p className={styles.examinerPosition} aria-live="polite" aria-atomic="true">
                  <span className={styles.examinerPositionNumber}>{String(activeIndex + 1).padStart(2, "0")}</span>
                  <span aria-hidden="true"> / {String(total).padStart(2, "0")}</span>
                  <span className={styles.examinerSrOnly}>
                    {" "}
                    dari {total}: {examiners[activeIndex].title}
                  </span>
                </p>
              </div>

              <button
                type="button"
                className={styles.examinerArrow}
                onClick={() => moveBy(1)}
                aria-label="Penguji berikutnya"
                aria-controls="carousel-penguji"
              >
                <LandingIcon name="chevron" size={18} />
              </button>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
