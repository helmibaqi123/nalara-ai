import { EvaluationSection } from "@/components/landing/EvaluationSection";
import { ExaminerSection } from "@/components/landing/ExaminerSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { ScrollToTop } from "@/components/landing/ScrollToTop";

import styles from "@/components/landing/landing.module.css";

export default function Home() {
  return (
    <>
      <ScrollToTop />
      <a className={styles.skipLink} href="#konten-utama">Lewati ke konten utama</a>
      <span id="konten-utama" tabIndex={-1} aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, width: 0, height: 0, overflow: "hidden", outline: "none" }} />
      <LandingNavbar />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <ExaminerSection />
        <EvaluationSection />
      </main>
      <LandingFooter />
    </>
  );
}
