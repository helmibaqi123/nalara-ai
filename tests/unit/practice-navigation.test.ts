import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DeckReviewView } from "@/components/deck-review-view";
import { MicTestView } from "@/components/mic-test-view";
import { PracticeStepsView } from "@/components/practice-steps-view";
import { PresenterView } from "@/components/presenter-view";
import { SessionFormView } from "@/components/session-form-view";
import { deckStaysLocked, leaveDescription } from "@/features/practice/practice-flow";
import { micWarning } from "@/features/recording/mic-test";

const noop = () => {};

describe("navigasi kembali antar tahapan latihan baru", () => {
  it("mengunci deck hanya bila server menolak ganti deck, dan tidak menawarkan langkah di bawah batas", () => {
    // Rekaman tidak terbaca: server mengembalikan sesi ke deck_checked, jadi deck boleh diganti.
    expect(deckStaysLocked("deck_checked")).toBe(false);
    expect(deckStaysLocked("failed")).toBe(true);
    expect(deckStaysLocked("analyzing_presentation")).toBe(true);
    expect(deckStaysLocked(null)).toBe(true);

    const html = renderToStaticMarkup(
      createElement(PracticeStepsView, { current: 4, reachable: 2, minReachable: 2, onSelect: noop }),
    );
    expect(html).toContain('aria-label="Kembali ke Mikrofon"');
    expect(html).not.toContain('aria-label="Kembali ke Form"');
    expect(html).not.toContain('aria-label="Kembali ke Cek deck"');
  });

  it("memperingatkan suara terlalu pelan atau keras, tetapi tidak saat hening", () => {
    expect(micWarning(0.02)).toBeNull();
    expect(micWarning(0.15)).toBe("low");
    expect(micWarning(0.5)).toBeNull();
    expect(micWarning(0.95)).toBe("high");

    const html = (warning: "low" | "high") =>
      renderToStaticMarkup(
        createElement(MicTestView, { status: "detected", level: 0.5, warning, error: null, onStart: noop, onContinue: noop }),
      );
    expect(html("low")).toContain("Suaramu terlalu pelan");
    expect(html("high")).toContain("Suaramu terlalu keras");
  });

  it("menjadikan langkah sebelumnya pada PracticeStepsView dapat diklik saat diaktifkan", () => {
    const html = renderToStaticMarkup(
      createElement(PracticeStepsView, { current: 2, reachable: 2, onSelect: noop }),
    );
    expect(html).toContain('aria-label="Kembali ke Form"');
    expect(html).toContain('aria-label="Kembali ke Cek deck"');
    expect(html).not.toContain('aria-label="Kembali ke Mikrofon"');
    expect(html).not.toContain('aria-label="Kembali ke Presentasi"');
  });

  it("menampilkan tombol kembali ke mikrofon pada PresenterView hanya sebelum rekaman dimulai", () => {
    const base = {
      canvasRef: { current: null },
      slide: 1,
      totalSlides: 5,
      elapsedMs: 0,
      targetMs: 300_000,
      onStart: noop,
      onStop: noop,
      onPrevious: noop,
      onNext: noop,
      onBack: noop,
    };
    const idleHtml = renderToStaticMarkup(createElement(PresenterView, { ...base, recording: false }));
    expect(idleHtml).toContain("Kembali ke mikrofon");

    const recHtml = renderToStaticMarkup(createElement(PresenterView, { ...base, recording: true }));
    expect(recHtml).not.toContain("Kembali ke mikrofon");
    expect(recHtml).toContain("Sedang merekam.");
  });

  it("memberikan keterangan singkat ketika form terkunci setelah sesi dibuat", () => {
    const render = (chargesQuota: boolean) =>
      renderToStaticMarkup(
        createElement(SessionFormView, {
          eventTypes: [{ id: "lomba", label: "Lomba", allowed_roles: ["juri"] }],
          roles: [{ id: "juri", label: "Juri lomba" }],
          themes: [{ id: "teknik", label: "Teknik" }],
          values: { eventType: "lomba", role: "juri", theme: "teknik", minutes: "5" },
          locked: true,
          busy: false,
          canSubmit: true,
          error: null,
          fileName: "deck.pdf",
          sampleHref: "/contoh-deck.pdf",
          onUseSample: noop,
          onChange: noop,
          onFileChange: noop,
          onSubmit: noop,
          chargesQuota,
        }),
      );
    const html = render(false);
    expect(html).toContain("Pengaturan acara dan durasi sudah dikunci untuk sesi ini");

    // Keterangan jatah hanya tampil sebelum latihan dibuat di server.
    expect(html).not.toContain("memakai 1 jatahmu");
    expect(render(true)).toContain("Menekan tombol ini memulai latihan dan memakai 1 jatahmu.");

    // Dialog keluar menyebut jatah hanya bila jatah memang sudah terpakai.
    expect(leaveDescription(false, false)).not.toMatch(/jatah/i);
    expect(leaveDescription(true, false)).toBe("Jatahmu yang sudah terpakai tidak kembali, dan latihan ini tidak bisa dilanjutkan.");
    expect(leaveDescription(true, true)).toBe("Latihan ini bisa hilang beserta jatahnya.");
  });

  it("menampilkan tombol aksi utama di DeckReviewView tanpa teks petunjuk tambahan", () => {
    const html = renderToStaticMarkup(
      createElement(DeckReviewView, {
        slides: [{ slide_no: 1, title: "Pembuka", word_count: 25, min_font_size_pt: 22, numbers: [], flags: { dense: false, small_font: false } }],
        relevance: "sesuai",
        relevanceReason: "Isi deck selaras dengan tema.",
        structureItems: [{ id: "sections_ordered", label: "Urutan bagian", pass: true, slide_no: null, note: "Runtut." }],
        busy: false,
        error: null,
        onReplaceDeck: noop,
        onContinue: noop,
      }),
    );
    expect(html).not.toContain("Langkah berikutnya: tes mikrofon sebelum mulai presentasi.");
    expect(html).toContain("Lanjut tes mikrofon");
    expect(html).toContain("Ganti deck");
  });

  it("menampilkan meter mikrofon tanpa badge peringatan atau keberhasilan yang berkedip", () => {
    const lowHtml = renderToStaticMarkup(
      createElement(MicTestView, { status: "detected", level: 0.12, error: null, onStart: noop, onContinue: noop }),
    );
    expect(lowHtml).not.toContain("Suaramu terlalu pelan");
    expect(lowHtml).toContain("Pelan");
    expect(lowHtml).toContain("Pas");

    const okHtml = renderToStaticMarkup(
      createElement(MicTestView, { status: "detected", level: 0.6, error: null, onStart: noop, onContinue: noop }),
    );
    expect(okHtml).not.toContain("Suaramu terdengar jelas");

    const errHtml = renderToStaticMarkup(
      createElement(MicTestView, { status: "idle", level: 0, error: "Izin mikrofon ditolak.", onStart: noop, onContinue: noop }),
    );
    expect(errHtml).toContain("Izin mikrofon ditolak.");
  });

  it("meredupkan isi tahapan deck 5 ketika tahapan sebelumnya belum lengkap", () => {
    const html = renderToStaticMarkup(
      createElement(SessionFormView, {
        eventTypes: [{ id: "lomba", label: "Lomba", allowed_roles: ["juri"] }],
        roles: [{ id: "juri", label: "Juri lomba" }],
        themes: [{ id: "teknik", label: "Teknik" }],
        values: { eventType: "", role: "", theme: "", minutes: "" },
        locked: false,
        busy: false,
        canSubmit: false,
        error: null,
        fileName: null,
        sampleHref: "/contoh-deck.pdf",
        onUseSample: noop,
        onChange: noop,
        onFileChange: noop,
        onSubmit: noop,
      }),
    );
    expect(html).toContain("opacity-45 select-none");
    expect(html).toContain('class="text-base font-semibold text-muted">Tarik PDF ke sini atau pilih file');
  });
});
