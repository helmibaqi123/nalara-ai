import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET as authCallback } from "@/app/auth/callback/route";
import { POST as authLogout } from "@/app/auth/keluar/route";
import { addOrUpdateToast, markToastClosing, patchToast } from "@/components/toast/toast-store";
import { ApiError, formatErrorToast } from "@/features/practice/api";
import { createClient } from "@/lib/supabase/server";
import {
  consumeClientFlashToast,
  FLASH_TOAST_COOKIE,
  FLASH_TOAST_PRESETS,
} from "@/lib/toast-flash";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
});

describe("toast-store", () => {
  it("membuka kembali toast dengan id yang sama meski sedang closing tanpa menduplikasi atau mewarisi aksi lama", () => {
    const first = addOrUpdateToast(
      [],
      {
        id: "upload",
        variant: "error",
        title: "Unggah gagal.",
        description: "Koneksi terputus.",
        actions: [{ label: "Coba lagi", onClick: () => {} }],
      },
      "gen-1",
      1000,
    );
    const closing = markToastClosing(first.next, "upload");
    expect(closing[0].closing).toBe(true);

    const reopened = addOrUpdateToast(
      closing,
      {
        id: "upload",
        variant: "info",
        title: "Mengunggah ulang...",
        duration: null,
        dismissible: false,
      },
      "gen-2",
      1100,
    );

    expect(reopened.next).toHaveLength(1);
    expect(reopened.next[0]).toMatchObject({
      id: "upload",
      variant: "info",
      title: "Mengunggah ulang...",
      description: undefined,
      actions: [],
      closing: false,
      dismissible: false,
      duration: null,
      timerResetKey: 1,
    });
  });

  it("menghapus detail dan tombol aksi error saat toast diperbarui menjadi sukses", () => {
    const errorState = addOrUpdateToast(
      [],
      {
        id: "deck-check",
        variant: "error",
        title: "Pemeriksaan deck gagal.",
        description: "Gangguan jaringan.",
        actions: [{ label: "Coba lagi", onClick: () => {} }],
      },
      "gen-1",
      1000,
    );

    const successState = patchToast(
      errorState.next,
      "deck-check",
      {
        variant: "success",
        title: "Pemeriksaan deck selesai.",
        duration: 5000,
      },
      2000,
    );

    expect(successState[0]).toMatchObject({
      variant: "success",
      title: "Pemeriksaan deck selesai.",
      description: undefined,
      actions: [],
      duration: 5000,
    });
  });

  it("mencegah duplikasi beruntun dengan dedupeKey yang sama dalam jendela waktu singkat", () => {
    const first = addOrUpdateToast([], { variant: "success", title: "Jawaban terkirim.", dedupeKey: "jawaban-1" }, "g1", 1000);
    const second = addOrUpdateToast(
      first.next,
      { variant: "success", title: "Jawaban terkirim.", dedupeKey: "jawaban-1" },
      "g2",
      1400,
    );
    expect(second.next).toHaveLength(1);
    expect(second.id).toBe("g1");
  });
});

describe("formatErrorToast", () => {
  it("menggabungkan konteks aksi dan pesan backend secara informatif tanpa pengulangan", () => {
    expect(
      formatErrorToast("Pemeriksaan deck gagal.", new ApiError("Kuota sesi 24 jam ini sudah habis. Coba lagi nanti.")),
    ).toEqual({
      title: "Pemeriksaan deck gagal: Kuota sesi 24 jam ini sudah habis. Coba lagi nanti.",
    });

    expect(
      formatErrorToast("Unggah rekaman gagal.", new ApiError("Unggah rekaman gagal. Coba lagi.")),
    ).toEqual({
      title: "Unggah rekaman gagal. Coba lagi.",
    });

    expect(formatErrorToast("Gagal menghapus latihan.", new Error("Terjadi kesalahan."))).toEqual({
      title: "Gagal menghapus latihan.",
    });
  });
});

describe("flash toast login & logout", () => {
  it("mengonsumsi cookie flash toast sekali saja di browser lalu menghapusnya", () => {
    let cookieStore = `${FLASH_TOAST_COOKIE}=logout_success; other=1`;
    vi.stubGlobal("window", { location: { protocol: "http:" } });
    vi.stubGlobal("document", {
      get cookie() {
        return cookieStore;
      },
      set cookie(next: string) {
        if (next.includes("Max-Age=0")) {
          cookieStore = "other=1";
        }
      },
    });

    const consumed = consumeClientFlashToast();
    expect(consumed).toEqual(FLASH_TOAST_PRESETS.logout_success);
    expect(consumeClientFlashToast()).toBeNull();

    vi.unstubAllGlobals();
  });

  it("rute callback OAuth menaruh cookie hasil aktual untuk sukses, batal, dan gagal", async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValueOnce({ error: null }).mockResolvedValueOnce({
      error: { name: "AuthApiError" },
    });
    vi.mocked(createClient).mockResolvedValue({
      auth: { exchangeCodeForSession },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const okResponse = await authCallback(new Request("http://localhost/auth/callback?code=valid-code"));
    expect(okResponse.status).toBe(307);
    expect(okResponse.headers.get("location")).toBe("http://localhost/latihan");
    expect(okResponse.headers.get("set-cookie")).toContain(`${FLASH_TOAST_COOKIE}=login_success`);

    const cancelledResponse = await authCallback(new Request("http://localhost/auth/callback?error=access_denied"));
    expect(cancelledResponse.headers.get("location")).toBe("http://localhost/masuk?gagal=1");
    expect(cancelledResponse.headers.get("set-cookie")).toContain(`${FLASH_TOAST_COOKIE}=login_cancelled`);

    const failedResponse = await authCallback(new Request("http://localhost/auth/callback?code=bad-code"));
    expect(failedResponse.headers.get("location")).toBe("http://localhost/masuk?gagal=1");
    expect(failedResponse.headers.get("set-cookie")).toContain(`${FLASH_TOAST_COOKIE}=login_error`);
  });

  it("rute keluar menaruh feedback sesuai hasil aktual signOut atau penghapusan akun", async () => {
    const signOut = vi
      .fn()
      .mockResolvedValueOnce({ error: null })
      .mockResolvedValueOnce({ error: { message: "network error" } })
      .mockResolvedValueOnce({ error: null });
    vi.mocked(createClient).mockResolvedValue({
      auth: { signOut },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const okLogout = await authLogout(
      new Request("http://localhost/auth/keluar", { method: "POST" }),
      undefined,
    );
    expect(okLogout.status).toBe(303);
    expect(okLogout.headers.get("location")).toBe("http://localhost/");
    expect(okLogout.headers.get("set-cookie")).toContain(`${FLASH_TOAST_COOKIE}=logout_success`);

    const failedLogout = await authLogout(
      new Request("http://localhost/auth/keluar", { method: "POST" }),
      undefined,
    );
    expect(failedLogout.status).toBe(303);
    expect(failedLogout.headers.get("location")).toBe("http://localhost/akun");
    expect(failedLogout.headers.get("set-cookie")).toContain(`${FLASH_TOAST_COOKIE}=logout_error`);

    const deletedLogout = await authLogout(
      new Request("http://localhost/auth/keluar", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "reason=account_deleted",
      }),
      undefined,
    );
    expect(deletedLogout.status).toBe(303);
    expect(deletedLogout.headers.get("location")).toBe("http://localhost/");
    expect(deletedLogout.headers.get("set-cookie")).toContain(`${FLASH_TOAST_COOKIE}=account_deleted`);
  });
});
