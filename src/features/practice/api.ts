export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// idempotencyKey: dipakai ulang untuk permintaan yang sama agar AI tidak dipanggil dua kali.
export async function postJson<T>(url: string, body: unknown, idempotencyKey?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Koneksi terputus. Coba lagi.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error?.message ?? "Permintaan gagal. Coba lagi.", data?.error?.code ?? null);
  }
  return data as T;
}
