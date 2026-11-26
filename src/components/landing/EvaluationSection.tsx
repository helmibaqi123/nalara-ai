import { LandingIcon } from "./LandingIcon";
import { ScrollReveal } from "./ScrollReveal";
import styles from "./landing.module.css";

// Tempo adalah informasi, bukan aspek skor. Jeda hanya sebelum menjawab (PRD).
const calculated = ["Kecepatan bicara (informasi)", "Kata penambal (perkiraan)", "Jeda sebelum menjawab", "Ketepatan waktu", "Kepadatan slide", "Seberapa banyak baca slide"];
const assessed = ["Ketepatan jawaban", "Penguasaan konsep", "Jawaban berbasis data", "Struktur jawaban", "Bahasa & sikap"];

export function EvaluationSection() {
  return (
    <section id="yang-diukur" className={`${styles.container} ${styles.evaluationWrap}`} aria-labelledby="judul-penilaian">
      <ScrollReveal>
        <div className={styles.evaluation}>
          <div className={styles.evaluationHeading}><span className={styles.eyebrow}>PAHAMI HASILNYA, LATIH LAGI</span><h2 id="judul-penilaian">Yang diukur<span>.</span></h2></div>
          <div className={styles.evaluationGrid}>
            <div className={styles.evaluationColumn}><div className={styles.evaluationColumnTitle}><span className={styles.evaluationIcon}><LandingIcon name="report" size={22} /></span><h3>Dihitung oleh sistem</h3></div><ul>{calculated.map((item) => <li key={item}><LandingIcon name="check" size={17} /><span>{item}</span></li>)}</ul></div>
            <div className={styles.evaluationColumn}><div className={styles.evaluationColumnTitle}><span className={styles.evaluationIcon}><LandingIcon name="wave" size={22} /></span><h3>Dinilai AI, selalu dengan bukti</h3></div><ul>{assessed.map((item) => <li key={item}><LandingIcon name="check" size={17} /><span>{item}</span></li>)}</ul></div>
          </div>
          <div className={styles.evaluationFootnote}><span className={styles.estimateLabel}>Umpan balik latihan</span><p>AI bisa keliru. Hasil ini membantu kamu berlatih, bukan penilaian resmi atau validasi kebenaran karya.</p></div>
        </div>
      </ScrollReveal>
    </section>
  );
}
