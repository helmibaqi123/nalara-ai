export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError("Koneksi terputus. Coba lagi.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const statusFallback =
      response.status === 413
        ? "Ukuran data terlalu besar untuk dikirim."
        : response.status === 429
          ? "Terlalu banyak permintaan saat ini. Coba lagi sebentar lagi."
          : response.status >= 500
            ? "Layanan sedang mengalami kendala. Coba lagi sebentar lagi."
            : "Permintaan gagal. Coba lagi.";
    throw new ApiError(data?.error?.message ?? statusFallback, data?.error?.code ?? null);
  }
  return data as T;
}

export const getJson = <T>(url: string) => request<T>(url, { cache: "no-store" });

// idempotencyKey: dipakai ulang untuk permintaan yang sama agar AI tidak dipanggil dua kali.
export const postJson = <T>(url: string, body: unknown, idempotencyKey?: string, method = "POST") =>
  request<T>(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify(body),
  });

function normalizeClientErrorMessage(error: Error, fallback: string): string {
  if (error.name === "DeckError") return error.message;

  const raw = error.message.trim();
  if (!raw) return fallback;

  const lower = raw.toLowerCase();
  if (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("load failed") ||
    lower.includes("network request failed")
  ) {
    return "Koneksi internet terputus atau tidak stabil. Periksa jaringanmu lalu coba lagi.";
  }

  if (lower.includes("abort") || lower.includes("timeout") || lower.includes("timed out")) {
    return "Permintaan memakan waktu terlalu lama. Coba lagi sebentar lagi.";
  }

  if (lower.includes("unexpected token") || lower.includes("json")) {
    return fallback;
  }

  return raw;
}

export const toApiError = (cause: unknown, fallback = "Terjadi kesalahan. Coba lagi.") => {
  if (cause instanceof ApiError) return cause;
  if (cause instanceof Error) return new ApiError(normalizeClientErrorMessage(cause, fallback));
  return new ApiError(fallback);
};

/** Menyusun judul dan detail toast error dari penyebab aktual tanpa pengulangan kalimat. */
export function formatErrorToast(
  headline: string,
  cause: unknown,
  fallback = "Terjadi kesalahan.",
): { title: string; description?: string } {
  const message = toApiError(cause, fallback).message.trim();
  const cleanHeadline = headline.trim();
  const stem = cleanHeadline.replace(/\.+$/, "").toLowerCase();
  const lowerMessage = message.toLowerCase();

  if (!message || message === "Terjadi kesalahan." || lowerMessage.startsWith(stem)) {
    return {
      title: message && message !== "Terjadi kesalahan." ? message : cleanHeadline,
    };
  }

  return {
    title: `${cleanHeadline.replace(/\.+$/, "")}: ${message}`,
  };
}
