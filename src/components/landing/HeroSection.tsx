import Link from "next/link";
import { AvailabilityButton } from "./AvailabilityButton";
import { LandingIcon } from "./LandingIcon";
import { ParticleWave } from "./ParticleWave";
import styles from "./landing.module.css";

export function HeroSection() {
  return (
    <section className={styles.hero} aria-labelledby="judul-hero">
      <ParticleWave />
      <div className={styles.heroMask} aria-hidden="true" />
      <div className={`${styles.container} ${styles.heroInner}`}>
        <div className={styles.heroContent}>
          <h1 id="judul-hero">Latihan sidang sebelum <br />yang <em>beneran.</em></h1>
          <p>Presentasiin deck-mu pakai suara, terus jawab pertanyaan dari penguji AI: dosen, juri lomba, profesional, atau teman sebaya.</p>
          <div className={styles.heroActions}>
            <Link href="/latihan" className={`${styles.button} ${styles.buttonButter}`}>Mulai latihan</Link>
            <AvailabilityButton feature="demo" className={`${styles.button} ${styles.buttonHeroSecondary}`}><LandingIcon name="play" size={17} />Coba akun demo</AvailabilityButton>
          </div>
        </div>
      </div>
    </section>
  );
}
