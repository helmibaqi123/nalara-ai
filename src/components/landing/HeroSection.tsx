import Link from "next/link";
import { ParticleWave } from "./ParticleWave";
import styles from "./landing.module.css";

export function HeroSection() {
  return (
    <section className={styles.hero} aria-labelledby="judul-hero">
      <ParticleWave />
      <div className={styles.heroMask} aria-hidden="true" />
      <div className={`${styles.container} ${styles.heroInner}`}>
        <div className={styles.heroContent}>
          <h1 id="judul-hero">Latih bicara, <br /><em>sampaikan karya.</em></h1>
          <p>Latihan presentasi dengan slide dan suaramu sendiri, lalu jawab pertanyaan dari AI yang berperan sebagai dosen, juri lomba, profesional, atau teman sebaya. Cocok untuk persiapan presentasi kelas hingga sidang.</p>
          <div className={styles.heroActions}>
            <Link href="/latihan" className={`${styles.button} ${styles.buttonButter}`}>Mulai latihan</Link>
            <Link href="/masuk" className={`${styles.button} ${styles.buttonHeroSecondary}`}>Masuk</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
