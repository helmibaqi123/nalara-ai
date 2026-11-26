import { AppError } from "@/lib/errors";

// Perlindungan CSRF untuk permintaan yang mengubah data.
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin) return;

  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (!URL.canParse(origin) || new URL(origin).host !== host) {
    throw new AppError("FORBIDDEN", "Asal permintaan tidak diizinkan.");
  }
}

export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new AppError("VALIDATION_ERROR", "Data harus berformat JSON.");
  }
  try {
    return await request.json();
  } catch {
    throw new AppError("VALIDATION_ERROR", "Data harus berformat JSON.");
  }
}
