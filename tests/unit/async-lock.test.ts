import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { GoogleButtonView } from "@/components/google-button-view";
import { MicTestView } from "@/components/mic-test-view";
import { QaView } from "@/components/qa-view";
import { SessionFormView } from "@/components/session-form-view";

const noop = () => {};

describe("kunci tombol proses asynchronous", () => {
  it("menonaktifkan tombol Aktifkan mikrofon dan menampilkan spinner saat sedang meminta akses mikrofon", () => {
    const busyHtml = renderToStaticMarkup(
      createElement(MicTestView, {
        status: "idle",
        level: 0,
        starting: true,
        error: null,
        onStart: noop,
        onContinue: noop,
      }),
    );
    expect(busyHtml).toContain("disabled");
    expect(busyHtml).toContain('aria-busy="true"');
    expect(busyHtml).toContain("Menyiapkan mikrofon...");

    const readyHtml = renderToStaticMarkup(
      createElement(MicTestView, {
        status: "idle",
        level: 0,
        starting: false,
        error: null,
        onStart: noop,
        onContinue: noop,
      }),
    );
    expect(readyHtml).not.toContain('aria-busy="true"');
    expect(readyHtml).toContain("Aktifkan mikrofon");
  });

  it("menonaktifkan tombol aksi QaView saat busy atau phase thinking dan mengaktifkannya kembali saat ready", () => {
    const base = {
      answeredCount: 1,
      targetCount: 3,
      questionText: "Jelaskan metodologi penelitian Anda.",
      isFollowup: false,
      elapsedMs: 0,
      maxMs: 120_000,
      error: null,
      canResend: true,
      onResend: noop,
      onReplay: noop,
      onStartAnswer: noop,
      onStopAnswer: noop,
      onEnd: noop,
    };

    const busyHtml = renderToStaticMarkup(
      createElement(QaView, { ...base, phase: "ready", busy: true }),
    );
    expect(busyHtml).toContain('aria-busy="true"');
    expect(busyHtml).toContain('disabled=""');

    const readyHtml = renderToStaticMarkup(
      createElement(QaView, { ...base, phase: "ready", busy: false }),
    );
    expect(readyHtml).toContain('aria-busy="false"');
    expect(readyHtml).not.toContain('disabled=""');
  });

  it("menonaktifkan GoogleButtonView dan SessionFormView (termasuk deck contoh) saat proses berjalan", () => {
    const googleBusy = renderToStaticMarkup(
      createElement(GoogleButtonView, { busy: true, failed: false, onSignIn: noop }),
    );
    expect(googleBusy).toContain("disabled");
    expect(googleBusy).toContain('aria-busy="true"');

    const formBusy = renderToStaticMarkup(
      createElement(SessionFormView, {
        eventTypes: [{ id: "sidang", label: "Sidang", allowed_roles: ["dosen"] }],
        roles: [{ id: "dosen", label: "Dosen penguji" }],
        themes: [{ id: "teknik", label: "Teknik" }],
        values: { eventType: "sidang", role: "dosen", theme: "teknik", minutes: "5" },
        locked: false,
        busy: true,
        canSubmit: true,
        error: null,
        fileName: "materi.pdf",
        sampleHref: "/contoh-deck.pdf",
        onUseSample: noop,
        onChange: noop,
        onFileChange: noop,
        onSubmit: noop,
      }),
    );
    expect(formBusy).toContain("Memeriksa deck...");
    expect(formBusy).toContain('id="f-deck"');
    expect(formBusy).toContain('disabled=""');
  });
});
