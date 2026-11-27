import { describe, expect, it } from "vitest";

import {
  addOrUpdateToast,
  DEDUPE_WINDOW_MS,
  DEFAULT_TOAST_DURATION,
  markToastClosing,
  MAX_VISIBLE_TOASTS,
  patchToast,
  removeToastById,
  resolveToastDuration,
} from "@/components/toast/toast-store";
import type { ToastRecord } from "@/components/toast/types";

describe("toast-store", () => {
  it("menetapkan durasi default sesuai urgensi varian", () => {
    expect(resolveToastDuration("success")).toBe(6500);
    expect(resolveToastDuration("info")).toBe(7000);
    expect(resolveToastDuration("warning")).toBeNull();
    expect(resolveToastDuration("error")).toBeNull();
    expect(DEFAULT_TOAST_DURATION.success).toBe(6500);
    expect(resolveToastDuration("success", null)).toBeNull();
    expect(resolveToastDuration("error", 4000)).toBe(4000);
  });

  it("mencegah duplikasi notifikasi identik dalam jendela waktu singkat", () => {
    const t1 = addOrUpdateToast([], { title: "Data diri tersimpan.", variant: "success" }, "id-1", 1000);
    expect(t1.next).toHaveLength(1);
    expect(t1.id).toBe("id-1");

    const t2 = addOrUpdateToast(
      t1.next,
      { title: "Data diri tersimpan.", variant: "success" },
      "id-2",
      1000 + DEDUPE_WINDOW_MS - 100,
    );
    expect(t2.next).toHaveLength(1);
    expect(t2.id).toBe("id-1");

    const t3 = addOrUpdateToast(
      t2.next,
      { title: "Data diri tersimpan.", variant: "success" },
      "id-3",
      1000 + DEDUPE_WINDOW_MS + 100,
    );
    expect(t3.next).toHaveLength(2);
  });

  it("memperbarui toast yang sedang berjalan saat id sama digunakan", () => {
    const start = addOrUpdateToast(
      [],
      { id: "upload-audio", title: "Mengunggah rekaman...", variant: "info", duration: null },
      "gen-1",
      1000,
    );
    const updated = patchToast(
      start.next,
      "upload-audio",
      { title: "Rekaman tersimpan.", variant: "success" },
      2500,
    );

    expect(updated).toHaveLength(1);
    expect(updated[0].variant).toBe("success");
    expect(updated[0].title).toBe("Rekaman tersimpan.");
    expect(updated[0].duration).toBe(6500);
    expect(updated[0].timerResetKey).toBe(1);
  });

  it("membatasi jumlah toast aktif maksimal dan menutup yang paling lama", () => {
    let list: ToastRecord[] = [];
    for (let i = 1; i <= MAX_VISIBLE_TOASTS + 1; i += 1) {
      const res = addOrUpdateToast(
        list,
        { title: `Notifikasi ${i}`, variant: "info" },
        `id-${i}`,
        i * 1500,
      );
      list = res.next;
    }

    const open = list.filter((item) => !item.closing);
    const closing = list.filter((item) => item.closing);

    expect(open).toHaveLength(MAX_VISIBLE_TOASTS);
    expect(closing.map((item) => item.id)).toEqual(["id-1"]);
  });

  it("menandai toast closing lalu menghapusnya setelah transisi keluar", () => {
    const initial = addOrUpdateToast([], { title: "Sesi dihapus.", variant: "info" }, "id-1", 1000).next;
    const closing = markToastClosing(initial, "id-1");
    expect(closing[0].closing).toBe(true);

    const removed = removeToastById(closing, "id-1");
    expect(removed).toHaveLength(0);
  });
});
