import { PracticeJourneyShowcase } from "./PracticeJourneyShowcase";
import { ScrollReveal } from "./ScrollReveal";
import styles from "./landing.module.css";

export function HowItWorksSection() {
  return (
    <section id="cara-kerjanya" className={`${styles.container} ${styles.journeySection}`} aria-labelledby="judul-cara-kerja">
      <ScrollReveal>
        <PracticeJourneyShowcase
          heading={
            <div className={styles.journeyHeading}>
              <h2 id="judul-cara-kerja">Selangkah lebih <em>siap</em>.</h2>
            </div>
          }
        />
      </ScrollReveal>
    </section>
  );
}
