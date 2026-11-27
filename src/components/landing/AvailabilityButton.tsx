"use client";

import { useId, useRef, type ReactNode } from "react";
import { LandingIcon } from "./LandingIcon";
import styles from "./landing.module.css";

const notices = {
  demo: { title: "Demo sedang disiapkan", body: "Deck contoh belum tersedia. Kamu tetap bisa mulai berlatih menggunakan deck sendiri dan masuk dengan akun Google milikmu." },
  terms: { title: "Syarat layanan", body: "Dokumen syarat layanan lengkap sedang disiapkan. Informasi pemrosesan data dapat kamu baca pada kebijakan privasi." },
};

/** Hanya untuk tujuan yang belum tersedia; rute aktif memakai Link. */
export function AvailabilityButton({ feature, children, className }: { feature: keyof typeof notices; children: ReactNode; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const notice = notices[feature];
  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">{children}</button>
      <dialog ref={dialog} className={styles.noticeDialog} aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className={styles.noticeContent}>
          <button type="button" className={styles.closeButton} onClick={() => dialog.current?.close()} aria-label="Tutup pemberitahuan" autoFocus><LandingIcon name="close" size={20} /></button>
          <span className={styles.eyebrow}>AI PENGUJI</span>
          <h2 id={`${id}-title`}>{notice.title}</h2>
          <p id={`${id}-description`}>{notice.body}</p>
          <button type="button" className={`${styles.button} ${styles.buttonNavy}`} onClick={() => dialog.current?.close()}>Mengerti</button>
        </div>
      </dialog>
    </>
  );
}
