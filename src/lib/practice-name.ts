// Nama latihan: dibersihkan sebelum disimpan, dan nama cadangan bila belum ada. Aman dipakai di browser.

export const MAX_TITLE = 80;

export function cleanTitle(value: string | null | undefined): string | null {
  const text = (value ?? "").replace(/\p{C}+/gu, " ").replace(/\s+/g, " ").trim();
  return text.slice(0, MAX_TITLE).trim() || null;
}

// Zona waktu dipatok agar tampilan di server dan browser sama.
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(
    new Date(iso),
  );

export function practiceName(
  practice: { title: string | null; created_at: string },
  eventLabel: string,
  themeLabel: string,
): string {
  return practice.title ?? `${eventLabel} · ${themeLabel} · ${formatDate(practice.created_at)}`;
}
