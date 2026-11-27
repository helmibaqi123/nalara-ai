"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./landing.module.css";

export function ScrollReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = element.current;
    if (!node || !window.IntersectionObserver) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches || node.getBoundingClientRect().top < window.innerHeight) return;
    node.dataset.reveal = "pending";
    const reveal = () => { delete node.dataset.reveal; };
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { reveal(); observer.disconnect(); } }, { threshold: 0.08 });
    const onPreference = () => { if (media.matches) { reveal(); observer.disconnect(); } };
    observer.observe(node);
    media.addEventListener("change", onPreference);
    node.addEventListener("focusin", reveal);
    return () => { observer.disconnect(); media.removeEventListener("change", onPreference); node.removeEventListener("focusin", reveal); reveal(); };
  }, []);
  return <div ref={element} className={`${styles.reveal} ${className}`}>{children}</div>;
}
