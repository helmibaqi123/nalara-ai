"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LandingIcon } from "./LandingIcon";
import styles from "./landing.module.css";

const navigation = [
  { href: "#cara-kerjanya", label: "Cara kerja" },
  { href: "#pilih-penguji", label: "Pilihan penguji" },
  { href: "#yang-diukur", label: "Yang diukur" },
];

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className={styles.headerBand}>
      <div className={`${styles.container} ${styles.header}`}>
        <Link href="/" className={styles.wordmark} aria-label="AI Penguji, beranda"><Image src="/logo.png" alt="AI Penguji" width={40} height={40} className={styles.logoImage} />AI Penguji</Link>
        <nav aria-label="Navigasi utama" className={styles.desktopNav}>
          {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <div className={styles.navActions}>
          <Link href="/masuk" className={styles.loginButton}>Masuk</Link>
          <Link href="/latihan" className={`${styles.button} ${styles.buttonButter} ${styles.navCta}`}>Mulai latihan</Link>
          <button type="button" className={styles.menuButton} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="navigasi-seluler" aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}>
            <LandingIcon name={open ? "close" : "menu"} />
          </button>
        </div>
        <nav id="navigasi-seluler" className={styles.mobileNav} aria-label="Navigasi seluler" hidden={!open} onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
          {navigation.map((item) => <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>)}
        </nav>
      </div>
    </header>
  );
}
