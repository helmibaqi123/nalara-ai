import { EvaluationSection } from "@/components/landing/EvaluationSection";
import { ExaminerSection } from "@/components/landing/ExaminerSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { publicModules } from "@/lib/modules";

import styles from "@/components/landing/landing.module.css";

export default function Home() {
  const { event_types: eventTypes } = publicModules();

  return (
    <>
      <a className={styles.skipLink} href="#konten-utama">Lewati ke konten utama</a>
      <LandingNavbar />
      <main id="konten-utama" tabIndex={-1}>
        <HeroSection />
        <HowItWorksSection eventTypes={eventTypes} />
        <ExaminerSection />
        <EvaluationSection />
      </main>
      <LandingFooter />
    </>
  );
}
