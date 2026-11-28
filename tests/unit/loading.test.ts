import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DeckReviewView } from "@/components/deck-review-view";
import { FinishView } from "@/components/finish-view";
import { HistoryView } from "@/components/history-view";
import {
  AccountSkeleton,
  HistoryListSkeleton,
  PracticePageSkeleton,
  QaSkeleton,
  ReportSkeleton,
  Spinner,
} from "@/components/loading";
import { PracticeView } from "@/components/practice-view";
import { StatusView } from "@/components/status-view";
import type { Practice, PracticeViewProps } from "@/components/types";

const noop = () => {};

describe("reusable loading indicator Nalara", () => {
  it("merender Spinner dengan ukuran yang tepat, aria-hidden, dan dukungan reduced-motion", () => {
    const html = renderToStaticMarkup(createElement(Spinner, { size: "md" }));
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("animate-spin");
    expect(html).toContain("motion-reduce:animate-none");
    expect(html).toContain("size-5");
  });

  it("merender komponen Skeleton untuk daftar riwayat, laporan, akun, latihan, dan Q&A", () => {
    const historyHtml = renderToStaticMarkup(createElement(HistoryListSkeleton, { count: 2 }));
    expect(historyHtml).toContain("Memuat riwayat latihan.");
    expect(historyHtml).toContain("animate-pulse");

    const reportHtml = renderToStaticMarkup(createElement(ReportSkeleton));
    expect(reportHtml).toContain("Memuat laporan evaluasi.");
    expect(reportHtml).toContain("bg-navy");

    const accountHtml = renderToStaticMarkup(createElement(AccountSkeleton));
    expect(accountHtml).toContain("Memuat halaman akun.");

    const practiceHtml = renderToStaticMarkup(createElement(PracticePageSkeleton));
    expect(practiceHtml).toContain("Memuat halaman latihan.");

    const qaHtml = renderToStaticMarkup(createElement(QaSkeleton));
    expect(qaHtml).toContain("Memuat pertanyaan tanya jawab.");
  });

  it("menggunakan HistoryListSkeleton pada HistoryView saat loading dan tetap menampilkan status aksesibel", () => {
    const html = renderToStaticMarkup(
      createElement(HistoryView, {
        items: [],
        eventTypes: [],
        roles: [],
        themes: [],
        loading: true,
        error: null,
        noMatch: false,
        query: "",
        eventFilter: "",
        onQueryChange: noop,
        onEventFilterChange: noop,
        onOpen: noop,
      }),
    );
    expect(html).toContain("Memuat riwayat latihan.");
    expect(html).toContain("animate-pulse");
  });

  it("menampilkan spinner dan aria-busy pada tombol dan halaman yang sedang memproses", () => {
    const statusHtml = renderToStaticMarkup(
      createElement(StatusView, { message: "Menyiapkan laporan.", tone: "status", busy: true }),
    );
    expect(statusHtml).toContain("animate-spin");

    const deckReviewHtml = renderToStaticMarkup(
      createElement(DeckReviewView, {
        slides: [
          {
            slide_no: 1,
            title: "Pembuka",
            word_count: 20,
            min_font_size_pt: 22,
            numbers: [],
            flags: { dense: false, small_font: false },
          },
        ],
        relevance: "sesuai",
        relevanceReason: "Sesuai.",
        structureItems: [],
        busy: true,
        error: null,
        onReplaceDeck: noop,
        onContinue: noop,
      }),
    );
    expect(deckReviewHtml).toContain('aria-busy="true"');
    expect(deckReviewHtml).toContain("animate-spin");
    expect(deckReviewHtml).toContain("Memproses...");

    const finishHtml = renderToStaticMarkup(
      createElement(FinishView, {
        naming: true,
        name: "Latihan Sidang",
        saving: true,
        error: null,
        onNameChange: noop,
        onRepeat: noop,
        onFinish: noop,
        onSave: noop,
      }),
    );
    expect(finishHtml).toContain('aria-busy="true"');
    expect(finishHtml).toContain("animate-spin");
    expect(finishHtml).toContain("Menyimpan...");

    const practice: Practice = {
      id: "p1",
      title: "Latihan 1",
      event_type_id: "sidang",
      role_id: "dosen",
      theme_id: "teknik",
      target_duration_sec: 300,
      created_at: "2026-11-28T10:00:00Z",
      last_attempt_at: "2026-11-28T10:00:00Z",
      attempts: [
        {
          session_id: "s1",
          number: 1,
          status: "completed",
          total_score: 85,
          answered_count: 3,
          target_count: 3,
          created_at: "2026-11-28T10:00:00Z",
        },
      ],
    };
    const renameHtml = renderToStaticMarkup(
      createElement(
        PracticeView,
        {
          practice,
          name: "Latihan 1",
          settings: "Sidang · Dosen penguji · Teknik · 5 menit",
          selectedSessionId: "s1",
          editing: true,
          nameDraft: "Latihan Revisi",
          saving: true,
          error: null,
          onSelectAttempt: noop,
          onEditName: noop,
          onNameDraftChange: noop,
          onSaveName: noop,
          onCancelEdit: noop,
          onRepeat: noop,
          onDelete: noop,
        } as unknown as PracticeViewProps,
        null,
      ),
    );
    expect(renameHtml).toContain('aria-busy="true"');
    expect(renameHtml).toContain("animate-spin");
    expect(renameHtml).toContain("Menyimpan...");
  });
});
