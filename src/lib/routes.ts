// AC-1: selain daftar ini, halaman hanya bisa dibuka setelah masuk.
const PUBLIC_PAGES = new Set(["/", "/masuk", "/kebijakan-privasi", "/auth/callback", "/auth/keluar"]);

// Halaman pratinjau desain terbuka tanpa login, hanya saat development.
const isDevPreview = (pathname: string) =>
  process.env.NODE_ENV !== "production" && (pathname === "/pratinjau" || pathname.startsWith("/pratinjau/"));

export function isPublicPath(pathname: string): boolean {
  // Endpoint API memeriksa sendiri dan menjawab 401 dalam bentuk JSON.
  return pathname.startsWith("/api/") || PUBLIC_PAGES.has(pathname) || isDevPreview(pathname);
}
