import type { ToastOptions } from "@/components/toast/types";

export const FLASH_TOAST_COOKIE = "nalara_toast";

export type FlashToastKey =
  | "login_success"
  | "login_cancelled"
  | "login_error"
  | "logout_success"
  | "logout_error"
  | "account_deleted";

export const FLASH_TOAST_PRESETS: Record<FlashToastKey, ToastOptions> = {
  login_success: {
    id: "auth-login",
    variant: "success",
    title: "Berhasil masuk.",
    description: "Akun Google terhubung. Selamat berlatih di Nalara.",
    duration: 5000,
    dedupeKey: "flash:login_success",
  },
  login_cancelled: {
    id: "auth-login",
    variant: "warning",
    title: "Proses masuk dibatalkan.",
    description: "Izin masuk dengan Google dibatalkan sebelum selesai. Klik tombol masuk untuk mencoba lagi.",
    dedupeKey: "flash:login_cancelled",
  },
  login_error: {
    id: "auth-login",
    variant: "error",
    title: "Proses masuk gagal.",
    description: "Autentikasi Google tidak dapat diselesaikan di server. Silakan coba lagi.",
    dedupeKey: "flash:login_error",
  },
  logout_success: {
    id: "auth-logout",
    variant: "success",
    title: "Kamu telah keluar dari akun.",
    description: "Sesi akunmu telah diakhiri dengan aman.",
    duration: 5000,
    dedupeKey: "flash:logout_success",
  },
  logout_error: {
    id: "auth-logout",
    variant: "error",
    title: "Gagal keluar dari akun.",
    description: "Sesi belum dapat diakhiri di server. Coba lagi.",
    dedupeKey: "flash:logout_error",
  },
  account_deleted: {
    id: "account-delete",
    variant: "success",
    title: "Akun berhasil dihapus.",
    description: "Akun beserta seluruh latihan, transkrip, dan laporan telah dihapus.",
    duration: 6500,
    dedupeKey: "flash:account_deleted",
  },
};

function isFlashToastKey(value: string): value is FlashToastKey {
  return Object.prototype.hasOwnProperty.call(FLASH_TOAST_PRESETS, value);
}

/** Opsi cookie flash jangka pendek agar toast dapat bertahan melintasi redirect server. */
export function buildFlashCookieOptions(request: Request) {
  const isHttps =
    new URL(request.url).protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";

  return {
    path: "/",
    maxAge: 60,
    httpOnly: false,
    sameSite: "lax" as const,
    secure: isHttps,
  };
}

/** Membaca lalu langsung menghapus cookie flash toast di browser. */
export function consumeClientFlashToast(): ToastOptions | null {
  if (typeof document === "undefined") return null;

  const prefix = `${FLASH_TOAST_COOKIE}=`;
  const parts = document.cookie.split(";");
  let matchedValue: string | null = null;

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      matchedValue = decodeURIComponent(trimmed.slice(prefix.length));
      break;
    }
  }

  if (!matchedValue) return null;

  const secureAttr =
    typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${FLASH_TOAST_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secureAttr}`;

  return isFlashToastKey(matchedValue) ? FLASH_TOAST_PRESETS[matchedValue] : null;
}
