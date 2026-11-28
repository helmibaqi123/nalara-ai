import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ErrorPage from "@/app/error";
import { HistoryView } from "@/components/history-view";
import { DeckError, extractDeck } from "@/features/deck/extract";
import { ApiError, toApiError } from "@/features/practice/api";

const noop = () => {};

describe("pesan error yang mudah dipahami & pemulihan coba lagi", () => {
  it("menerjemahkan error teknis jaringan/browser ke bahasa Indonesia tanpa menghilangkan pesan ApiError & DeckError", () => {
    expect(toApiError(new ApiError("Kuota habis.", "QUOTA_EXCEEDED")).message).toBe("Kuota habis.");
    expect(toApiError(new DeckError("File harus PDF.")).message).toBe("File harus PDF.");
    expect(toApiError(new TypeError("Failed to fetch")).message).toContain("Koneksi internet terputus");
    expect(toApiError(new Error("Request aborted due to timeout")).message).toContain("terlalu lama");
    expect(toApiError(new SyntaxError("Unexpected token < in JSON"), "Data gagal diproses.").message).toBe(
      "Data gagal diproses.",
    );
  });

  it("menampilkan pesan kesalahan dan tombol coba lagi pada HistoryView sambil mempertahankan filter", () => {
    const html = renderToStaticMarkup(
      createElement(HistoryView, {
        items: [],
        eventTypes: [{ id: "sidang", label: "Sidang" }],
        roles: [],
        themes: [],
        loading: false,
        error: "Koneksi terputus. Coba lagi.",
        noMatch: false,
        query: "skripsi",
        eventFilter: "sidang",
        onQueryChange: noop,
        onEventFilterChange: noop,
        onOpen: noop,
        onRetry: noop,
      }),
    );

    expect(html).toContain("Koneksi terputus. Coba lagi.");
    expect(html).toContain("Coba lagi");
    expect(html).toContain('value="skripsi"');
  });

  it("menghubungkan tombol Coba lagi pada halaman error global ke retry Next.js yang mengambil ulang data", () => {
    const retry = vi.fn();
    const element = ErrorPage({ error: new Error("boom"), retry });
    const html = renderToStaticMarkup(element);
    expect(html).toContain("Coba lagi");
    expect(html).toContain("Ke beranda");

    element.props.onRetry();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("menolak file non-PDF pada extractDeck dengan pesan ramah berbahasa Indonesia", async () => {
    const fakePptx = new File(["dummy"], "materi.pptx", {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });
    await expect(extractDeck(fakePptx, 540)).rejects.toMatchObject({
      name: "DeckError",
      message: "File harus PDF. Ekspor PPT/PPTX ke PDF terlebih dahulu.",
    });
  });
});
