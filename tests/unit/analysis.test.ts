import { describe, expect, it } from "vitest";

import { verifyEvidence } from "@/lib/ai/evidence";
import { matchesAudioType } from "@/lib/analysis/audio-format";
import { canonicalNumber, normalizeNumbers, spokenNumbers } from "@/lib/analysis/numbers";
import {
  computeSpeechMetrics,
  countFillers,
  findNumberMismatches,
  slideAt,
  speechFromSlideRatio,
} from "@/lib/analysis/speech-metrics";
import { content } from "@/lib/modules";

describe("angka", () => {
  it.each([
    ["delapan puluh lima persen", "85%"],
    ["seratus dua puluh responden", "120 responden"],
    ["tahun dua ribu dua puluh empat.", "tahun 2024."],
    ["tiga koma lima", "3.5"],
    ["sebelas dan dua belas", "11 dan 12"],
    ["seribu dua ratus", "1200"],
    ["1,5 juta rupiah", "1500000 rupiah"],
    ["satu dua tiga", "1 2 3"],
  ])("mengubah %s", (input, expected) => {
    expect(normalizeNumbers(input)).toBe(expected);
  });

  it("tidak mengubah kata biasa, termasuk yang mirip nama properti objek", () => {
    const text = "constructor toString ratusan beberapa ribu orang";
    expect(normalizeNumbers(text)).toBe(text);
  });

  it("menyeragamkan penulisan slide", () => {
    expect(canonicalNumber("1.000.000")).toBe("1000000");
    expect(canonicalNumber("84,5%")).toBe("84.5%");
    expect(spokenNumbers("85 persen dan 85%")).toEqual(["85%"]);
  });
});

const seg = (text: string, start_ms: number) => ({ text, start_ms, end_ms: start_ms + 1000 });
const slides = [
  { slide_no: 1, text: "Akurasi model 85% pada 1.200 data", numbers: ["85%", "1.200"] },
  { slide_no: 2, text: "Biaya operasional", numbers: [] },
];
const events = [
  { slide_no: 1, offset_ms: 0 },
  { slide_no: 2, offset_ms: 10_000 },
];

describe("angka berbeda", () => {
  it("menandai persen dan angka besar yang tidak ada di slide", () => {
    const found = findNumberMismatches(
      [seg("akurasinya sembilan puluh persen dari seribu data", 1000)],
      events,
      slides,
    );
    expect(found.map((item) => item.spoken)).toEqual(["90%", "1000"]);
    expect(found[0]).toMatchObject({ slide_no: 1, slide_values: ["85%"] });
  });

  it("mengabaikan angka kecil, pembulatan, angka dari slide lain, dan slide tanpa angka sejenis", () => {
    const found = findNumberMismatches(
      [seg("ada 3 alasan, akurasi 85 persen", 1000), seg("biaya 500 ribu dan 1.200 data", 11_000)],
      events,
      slides,
    );
    expect(found).toEqual([]);
  });
});

describe("metrik ucapan", () => {
  const word = (w: string, start_ms: number) => ({ w, start_ms, end_ms: start_ms + 200 });

  it("menentukan slide dari waktu", () => {
    expect(slideAt(events, 9999)).toBe(1);
    expect(slideAt(events, 10_000)).toBe(2);
  });

  it("menghitung kata penambal tanpa menghitung kata umum", () => {
    const words = ["Eeee,", "jadi", "ya", "anu", "emm", "apa", "namanya", "e"].map((w, i) => word(w, i));
    expect(countFillers(words, content.fillerWords)).toBe(4);
    // "aaa" dan "aa" dihitung; huruf "a" tunggal tidak.
    expect(countFillers(["Aaa,", "aa", "a", "ada"].map((w, i) => word(w, i)), content.fillerWords)).toBe(2);
  });

  it("mengukur porsi ucapan yang berasal dari slide", () => {
    const slide = "pengelolaan sampah rumah tangga masih rendah di kawasan perkotaan padat penduduk";
    expect(speechFromSlideRatio(slide, slide)).toBe(1);
    expect(speechFromSlideRatio("menurut saya persoalan ini muncul karena warga tidak punya tempat memilah", slide)).toBe(0);
    expect(speechFromSlideRatio("terlalu sedikit kata", slide)).toBeNull();
  });

  it("merangkum durasi, selisih target, dan waktu per slide", () => {
    const metrics = computeSpeechMetrics({
      words: [word("halo", 0), word("eee", 11_000)],
      segments: [],
      events,
      slides,
      durationMs: 30_000,
      targetSec: 60,
      fillers: content.fillerWords,
    });
    expect(metrics).toMatchObject({ duration_deviation_ratio: 0.5, wpm: 4, filler_count: 1, filler_per_min: 2 });
    expect(metrics.per_slide.map((slide) => slide.duration_ms)).toEqual([10_000, 20_000]);
  });
});

describe("pemeriksaan kutipan (AC-15)", () => {
  const lines = [
    { text: "Selamat pagi, kami menguji aplikasi ini pada dua puluh petani.", start_ms: 0 },
    { text: "Hasilnya cukup baik menurut mereka.", start_ms: 5000 },
  ];

  it("menerima kutipan persis, beda tanda baca, dan angka berbentuk kata", () => {
    expect(verifyEvidence("kami menguji aplikasi ini pada 20 petani", lines)?.start_ms).toBe(0);
    expect(verifyEvidence("Hasilnya cukup baik", lines)?.start_ms).toBe(5000);
  });

  it("menerima selisih ketik kecil tetapi menolak kutipan karangan", () => {
    // Yang dikembalikan adalah ucapan asli, bukan versi model.
    expect(verifyEvidence("kami menguji aplikasinya ini pada 20 petani", lines)?.text).toBe(
      "kami menguji aplikasi ini pada dua puluh petani",
    );
    expect(verifyEvidence("kami menjual aplikasi kepada seratus koperasi", lines)).toBeNull();
    expect(verifyEvidence("buruk", lines)).toBeNull();
    expect(verifyEvidence("", lines)).toBeNull();
  });
});

describe("jenis file audio", () => {
  const bytes = (values: number[]) => new Uint8Array(values);
  const text = (value: string) => new TextEncoder().encode(value);

  it("mencocokkan byte awal dengan jenisnya", () => {
    expect(matchesAudioType(bytes([0x1a, 0x45, 0xdf, 0xa3]), "audio/webm")).toBe(true);
    expect(matchesAudioType(text("OggS...."), "audio/ogg")).toBe(true);
    expect(matchesAudioType(text("....ftypisom"), "audio/mp4")).toBe(true);
    expect(matchesAudioType(text("RIFF....WAVE"), "audio/wav")).toBe(true);
    expect(matchesAudioType(text("<html></html>"), "audio/webm")).toBe(false);
  });
});
