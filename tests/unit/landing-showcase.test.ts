import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { EvaluationSection } from "@/components/landing/EvaluationSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { StageShowcase } from "@/components/landing/StageShowcases";

describe("animated product showcase pada section Selangkah lebih siap", () => {
  it("merender heading, empat tahapan interaktif, dan showcase awal tanpa pembungkus navy", () => {
    const html = renderToStaticMarkup(createElement(HowItWorksSection));
    expect(html).toContain("Selangkah lebih <em>siap</em>.");
    expect(html).toContain("Siapkan materimu");
    expect(html).toContain("Mulai presentasi");
    expect(html).toContain("Hadapi pengujimu");
    expect(html).toContain("Pahami hasilnya");
    expect(html).toContain("proposal-sidang.pdf");
    expect(html).toContain("Pemeriksaan deck");
  });

  it("merender seluruh empat visualisasi tahapan produk secara lengkap", () => {
    const scanHtml = renderToStaticMarkup(
      createElement(StageShowcase, { stageId: "siapkan", inViewport: true, reducedMotion: false }),
    );
    expect(scanHtml).toContain("Kepadatan teks");
    expect(scanHtml).toContain("Ukuran huruf");
    expect(scanHtml).toContain("Struktur materi");

    const presentHtml = renderToStaticMarkup(
      createElement(StageShowcase, { stageId: "presentasi", inViewport: true, reducedMotion: false }),
    );
    expect(presentHtml).toContain("Slide 03 / 12");
    expect(presentHtml).toContain("Merekam");
    expect(presentHtml).toContain("04:12");
    expect(presentHtml).toContain("Suara tertangkap");

    const voiceHtml = renderToStaticMarkup(
      createElement(StageShowcase, { stageId: "tanya-jawab", inViewport: true, reducedMotion: false }),
    );
    expect(voiceHtml).toContain("Dosen penguji");
    expect(voiceHtml).toContain("Merujuk Slide 4");
    expect(voiceHtml).toContain("Menjawab");
    expect(voiceHtml).toContain("0:24");

    const evalHtml = renderToStaticMarkup(
      createElement(StageShowcase, { stageId: "hasil", inViewport: true, reducedMotion: true }),
    );
    expect(evalHtml).toContain("86");
    expect(evalHtml).toContain("/100");
    expect(evalHtml).toContain("Tanya jawab");
    expect(evalHtml).toContain("Rekomendasi utama");
    expect(evalHtml).toContain('data-revealed="true"');
  });

  it("merender section Yang diukur dengan header terpusat, surface biru-putih tertukar, dan tanpa disclaimer", () => {
    const html = renderToStaticMarkup(createElement(EvaluationSection));
    expect(html).toContain("Bukan sekadar <em>angka.</em>");
    expect(html).toContain("Pahami bagaimana setiap latihanmu dievaluasi.");
    expect(html).toContain("Dihitung oleh sistem");
    expect(html).toContain("Dinilai oleh AI");
    expect(html).toContain("Kesigapan menjawab");
    expect(html).toContain("Cakupan materi dan angka");
    expect(html).not.toContain("AI bisa keliru");
    expect(html).not.toContain("PAHAMI HASILNYA");
    expect(html).not.toContain("Umpan balik latihan");
  });
});
