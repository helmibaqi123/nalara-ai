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
    throw new ApiError(data?.error?.message ?? "Permintaan gagal. Coba lagi.", data?.error?.code ?? null);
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

export const toApiError = (cause: unknown, fallback = "Terjadi kesalahan.") =>
  cause instanceof ApiError ? cause : new ApiError(cause instanceof Error ? cause.message : fallback);
