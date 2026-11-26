import { EventTypePicker } from "./EventTypePicker";
import { LandingIcon } from "./LandingIcon";
import { ScrollReveal } from "./ScrollReveal";
import styles from "./landing.module.css";

const steps = [
  { number: "01", icon: "file", title: "Upload deck & pilih penguji", description: "Siapkan deck PDF-mu. Pilih jenis acara dan gaya penguji yang sesuai." },
  { number: "02", icon: "mic", title: "Presentasi, lalu jawab pertanyaan lisan", description: "Sampaikan materimu dengan suara, lalu latih jawaban untuk pertanyaan penguji AI." },
  { number: "03", icon: "report", title: "Baca laporan: skor, bukti, saran", description: "Kenali yang sudah baik dan bagian yang perlu dilatih, lengkap dengan buktinya." },
] as const;

export function HowItWorksSection({ eventTypes }: { eventTypes: { id: string; label: string; allowed_roles: string[] }[] }) {
  return (
    <section id="cara-kerjanya" className={`${styles.container} ${styles.section}`} aria-labelledby="judul-cara-kerja">
      <ScrollReveal>
        <div className={styles.sectionHeading}>
          <div><span className={styles.eyebrow}>DARI DECK KE LEBIH SIAP</span><h2 id="judul-cara-kerja">Cara kerjanya<span className={styles.rustDot}>.</span></h2></div>
        </div>
        <ol className={styles.stepGrid}>
          {steps.map((step) => <li key={step.number} className={styles.stepCard}><div className={styles.stepTop}><span className={styles.stepNumber}>{step.number}</span><LandingIcon name={step.icon} size={26} /></div><h3>{step.title}</h3><p>{step.description}</p></li>)}
        </ol>
        <EventTypePicker eventTypes={eventTypes} />
      </ScrollReveal>
    </section>
  );
}
