"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LandingIcon } from "./LandingIcon";
import styles from "./landing.module.css";

const navigation = [
  { href: "#cara-kerjanya", label: "Cara kerja" },
  { href: "#pilih-penguji", label: "Pilihan penguji" },
  { href: "#yang-diukur", label: "Yang diukur" },
];

type NavbarTheme = "dark" | "light";

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<NavbarTheme>("dark");
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId = 0;

    const updateNavbarState = () => {
      frameId = 0;
      const y = window.scrollY;

      setScrolled((prevScrolled) => {
        const nextScrolled = prevScrolled ? y >= 48 : y > 76;
        if (!nextScrolled) {
          setTheme("dark");
          return false;
        }

        const surface = surfaceRef.current;
        if (surface) {
          const navRect = surface.getBoundingClientRect();
          const probeY = navRect.top + navRect.height / 2;

          const darkTargets = [
            "[aria-labelledby='judul-hero']",
            "#yang-diukur > div > div",
          ];

          const overDark = darkTargets.some((selector) => {
            const element = document.querySelector(selector);
            if (!element) return false;
            const rect = element.getBoundingClientRect();
            return probeY >= rect.top && probeY <= rect.bottom;
          });

          setTheme(overDark ? "dark" : "light");
        }

        return true;
      });
    };

    const scheduleUpdate = () => {
      if (frameId !== 0) return;
      frameId = window.requestAnimationFrame(updateNavbarState);
    };

    updateNavbarState();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <>
      <div className={styles.headerSpacer} aria-hidden="true" />
      <header
        className={styles.headerBand}
        data-scrolled={scrolled ? "true" : "false"}
        data-theme={scrolled ? theme : "dark"}
      >
        <div ref={surfaceRef} className={styles.headerSurface}>
          <div className={styles.header}>
            <Link href="/" className={styles.wordmark} aria-label="nalara, beranda"><Image src="/logo.png" alt="nalara" width={40} height={40} className={styles.logoImage} /><span className={styles.wordmarkText}>nalara<span className={styles.wordmarkDot} aria-hidden="true">.</span></span></Link>
            <nav aria-label="Navigasi utama" className={styles.desktopNav}>
              {navigation.map((item) => (
                <a key={item.href} href={item.href}>{item.label}</a>
              ))}
            </nav>
            <div className={styles.navActions}>
              <Link href="/masuk" className={styles.loginButton}>Masuk</Link>
              <Link href="/latihan" className={`${styles.button} ${styles.navCta}`}>Mulai latihan</Link>
              <button type="button" className={styles.menuButton} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="navigasi-seluler" aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}>
                <LandingIcon name={open ? "close" : "menu"} />
              </button>
            </div>
            <nav id="navigasi-seluler" className={styles.mobileNav} aria-label="Navigasi seluler" hidden={!open} onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
              {navigation.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              ))}
              <Link href="/latihan" className={styles.mobileCta} onClick={() => setOpen(false)}>Mulai latihan</Link>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
