// AC-1: selain daftar ini, halaman hanya bisa dibuka setelah masuk.
const PUBLIC_PAGES = new Set(["/", "/masuk", "/kebijakan-privasi", "/auth/callback", "/auth/keluar"]);

export function isPublicPath(pathname: string): boolean {
  // Endpoint API memeriksa sendiri dan menjawab 401 dalam bentuk JSON.
  return pathname.startsWith("/api/") || PUBLIC_PAGES.has(pathname);
}
