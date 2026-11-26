export async function postJson<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Koneksi terputus. Coba lagi.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message ?? "Permintaan gagal. Coba lagi.");
  return data as T;
}
