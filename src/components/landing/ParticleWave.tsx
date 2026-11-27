"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

import { createWaveLoop, createWaveSurface, projectWavePoint, waveProfile } from "./particle-wave";
import styles from "./landing.module.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export type ParticleWaveProps = {
  colors?: { particles?: string; highlights?: string };
  speed?: number;
  density?: number;
  amplitude?: number;
};

export function ParticleWave({ colors, speed = 0.65, density = 1, amplitude = 1 }: ParticleWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const particleColor = colors?.particles;
  const highlightColor = colors?.highlights;

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage || typeof Path2D === "undefined" || typeof ResizeObserver === "undefined" || typeof IntersectionObserver === "undefined") return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const palette = getComputedStyle(stage);
    const particles = particleColor || palette.getPropertyValue("--color-wave-particle").trim();
    const butter = highlightColor || palette.getPropertyValue("--color-butter").trim();
    let width = 0;
    let height = 0;
    let profile = waveProfile(1280, density, amplitude);
    let points = createWaveSurface(profile.columns, profile.rows);
    let inView = stage.getBoundingClientRect().bottom > 0 && stage.getBoundingClientRect().top < window.innerHeight;
    let resizingFrame: number | null = null;

    function draw(time: number) {
      if (!context || !canvas || width === 0 || height === 0) return;
      timeRef.current = time;
      context.clearRect(0, 0, width, height);
      // Kelompokkan partikel agar hanya ada 16 perubahan warna/opasitas per frame.
      const buckets = Array.from({ length: 16 }, () => new Path2D());
      for (const point of points) {
        const p = projectWavePoint(point, time, width, height, profile.scale, profile.amplitude);
        if (p.x < -3 || p.x > width + 3 || p.y < -3 || p.y > height + 3 || p.opacity < 0.04) continue;
        const index = Math.min(7, Math.floor(p.opacity * 8)) + (p.highlight ? 8 : 0);
        buckets[index].moveTo(p.x + p.radius, p.y);
        buckets[index].arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      }
      for (let index = 0; index < buckets.length; index++) {
        context.fillStyle = index < 8 ? particles : butter;
        context.globalAlpha = ((index % 8) + 0.5) / 8;
        context.fill(buckets[index]);
      }
      context.globalAlpha = 1;
      canvas.dataset.ready = "true";
    }

    const loop = createWaveLoop({ draw, requestFrame: requestAnimationFrame, cancelFrame: cancelAnimationFrame, speed, initialTime: timeRef.current });
    const canRender = () => inView && document.visibilityState !== "hidden";
    const updateActivity = () => {
      loop.setActive(canRender() && !reducedMotion && speed > 0);
      if (canRender() && (reducedMotion || speed <= 0)) loop.render();
    };

    function resize() {
      const bounds = stage!.getBoundingClientRect();
      width = Math.round(bounds.width);
      height = Math.round(bounds.height);
      if (!width || !height) return;
      profile = waveProfile(width, density, amplitude, window.devicePixelRatio || 1);
      points = createWaveSurface(profile.columns, profile.rows);
      canvas!.width = Math.round(width * profile.dpr);
      canvas!.height = Math.round(height * profile.dpr);
      context!.setTransform(profile.dpr, 0, 0, profile.dpr, 0, 0);
      if (canRender()) loop.render();
    }

    const onResize = () => {
      if (resizingFrame !== null) cancelAnimationFrame(resizingFrame);
      resizingFrame = requestAnimationFrame(() => { resizingFrame = null; resize(); });
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stage);
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateActivity(); });
    observer.observe(stage);
    document.addEventListener("visibilitychange", updateActivity);
    window.addEventListener("resize", onResize);
    resize();
    updateActivity();

    return () => {
      loop.dispose();
      if (resizingFrame !== null) cancelAnimationFrame(resizingFrame);
      resizeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateActivity);
      window.removeEventListener("resize", onResize);
    };
  }, [amplitude, density, highlightColor, particleColor, reducedMotion, speed]);

  return (
    <div ref={stageRef} className={styles.waveStage} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.waveCanvas} />
      <div className={styles.waveFallback} />
    </div>
  );
}
