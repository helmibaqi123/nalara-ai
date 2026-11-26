import { describe, expect, it } from "vitest";

import { analyzeSlide, countWords, extractNumbers } from "@/lib/analysis/deck-metrics";
import { summarizePage, type TextItemLike } from "@/lib/analysis/pdf-page";
import { readabilityThresholds } from "@/lib/modules";

const item = (str: string, size: number, hasEOL = true): TextItemLike => ({
  str,
  transform: [size, 0, 0, size, 0, 0],
  hasEOL,
});

describe("summarizePage", () => {
  it("menormalkan ukuran huruf terhadap tinggi halaman", () => {
    // Halaman Canva 1080 pt: huruf 36 pt setara 18 pt pada slide 540 pt.
    expect(summarizePage([item("Judul besar", 36)], 1080, 540).min_font_size_pt).toBe(18);
    expect(summarizePage([item("Judul besar", 18)], 540, 540).min_font_size_pt).toBe(18);
  });

  it("memilih judul dari huruf terbesar dan menggabungkan potongan satu baris", () => {
    const page = summarizePage(
      [item("Pendahuluan singkat", 20), item("Latar ", 40, false), item("Belakang", 40), item("Isi slide", 20)],
      540,
      540,
    );
    expect(page.title).toBe("Latar Belakang");
    expect(page.text).toBe("Pendahuluan singkat\nLatar Belakang\nIsi slide");
  });

  it("tidak menghitung nomor halaman dan bullet sebagai huruf terkecil", () => {
    const page = summarizePage([item("Isi utama slide", 24), item("12", 9), item("•", 8)], 540, 540);
    expect(page.min_font_size_pt).toBe(24);
  });

  it("membuang nomor halaman tetapi mempertahankan angka besar sebagai isi", () => {
    const page = summarizePage([item("85", 60), item("persen siswa lulus", 24), item("12", 9)], 540, 540);
    expect(page.text).toBe("85\npersen siswa lulus");
  });

  it("memberi null untuk halaman tanpa teks", () => {
    expect(summarizePage([], 540, 540)).toEqual({ title: null, text: "", min_font_size_pt: null });
  });
});

describe("metrik deck", () => {
  it("menghitung kata tanpa menghitung simbol", () => {
    expect(countWords("• Hasil — naik 12 % (n=30)")).toBe(4);
  });

  it("mengambil angka unik dari slide", () => {
    expect(extractNumbers("Naik 45 % dari 1.000.000, rata-rata 3,5 dan 45%")).toEqual(["45%", "1.000.000", "3,5"]);
  });

  it("memakai ambang dari modul rubrik", () => {
    const thresholds = readabilityThresholds();
    expect(thresholds).toEqual({ maxWords: 40, minFontPt: 18 });

    const dense = { slide_no: 1, title: null, text: "kata ".repeat(41), min_font_size_pt: 12 };
    expect(analyzeSlide(dense, thresholds).flags).toEqual({ dense: true, small_font: true });
    const fine = { slide_no: 2, title: null, text: "kata ".repeat(40), min_font_size_pt: 18 };
    expect(analyzeSlide(fine, thresholds).flags).toEqual({ dense: false, small_font: false });
  });
});
