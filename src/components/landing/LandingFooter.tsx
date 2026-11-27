import Image from "next/image";
import Link from "next/link";
import { AvailabilityButton } from "./AvailabilityButton";
import styles from "./landing.module.css";

export function LandingFooter() {
  return (
    <footer className={`${styles.container} ${styles.footer}`}>
      <div className={styles.footerTop}>
        <div><Link href="/" className={styles.wordmark}><Image src="/logo.png" alt="nalara" width={40} height={40} className={styles.logoImage} /><span className={styles.wordmarkText}>nalara<span className={styles.wordmarkDot} aria-hidden="true">.</span></span></Link><p>Ruang berlatih, sebelum hari yang berarti.</p></div>
        <div className={styles.sdg}><span aria-hidden="true">4</span><p>Mendukung SDG 4:<br /><strong>Pendidikan Berkualitas</strong></p></div>
      </div>
      <div className={styles.footerBottom}>
        <p>© 2026 nalara</p>
        <nav aria-label="Informasi layanan"><Link href="/kebijakan-privasi" className={styles.footerLink}>Kebijakan privasi</Link><AvailabilityButton feature="terms" className={styles.footerLink}>Syarat layanan</AvailabilityButton><Link href="/kebijakan-privasi#hak-dan-kontak" className={styles.footerLink}>Kontak</Link></nav>
        <span className={styles.footerCredit}>Dibuat untuk mahasiswa Indonesia.</span>
      </div>
    </footer>
  );
}
