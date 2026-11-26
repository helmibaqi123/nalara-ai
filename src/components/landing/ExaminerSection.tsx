import { LandingIcon } from "./LandingIcon";
import { ScrollReveal } from "./ScrollReveal";
import styles from "./landing.module.css";

const examiners = [
  { title: "Dosen penguji", icon: "academic", description: "metode dan dasar teori", question: "Mengapa Saudara memilih uji-t, bukan ANOVA?" },
  { title: "Juri lomba", icon: "award", description: "inovasi, dampak, bukti", question: "Apa bedanya karya ini dengan yang sudah ada?" },
  { title: "Profesional", icon: "briefcase", description: "penerapan nyata, biaya, risiko", question: "Berapa biaya menjalankan ini di satu kampus?" },
  { title: "Teman sebaya", icon: "people", description: "kejelasan untuk orang awam", question: "Bisa kasih contoh sederhananya?" },
] as const;

export function ExaminerSection() {
  return (
    <section id="pilih-penguji" className={`${styles.container} ${styles.section} ${styles.examinerSection}`} aria-labelledby="judul-penguji">
      <ScrollReveal>
        <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>EMPAT GAYA, SATU TUJUAN</span><h2 id="judul-penguji">Pilih pengujimu<span className={styles.rustDot}>.</span></h2></div></div>
        <div className={styles.examinerGrid}>
          {examiners.map((examiner) => <article key={examiner.title} className={styles.examinerCard}><span className={styles.examinerIcon}><LandingIcon name={examiner.icon} size={27} /></span><h3>{examiner.title}</h3><p className={styles.examinerDescription}>{examiner.description}</p><div className={styles.exampleQuestion}><span>CONTOH PERTANYAAN</span><blockquote>“{examiner.question}”</blockquote></div></article>)}
        </div>
      </ScrollReveal>
    </section>
  );
}
