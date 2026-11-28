"use client";

// Halaman saat terjadi kesalahan tak terduga. Rincian error tidak ditampilkan ke pengguna.
import { ServerErrorView } from "@/components/support/status-pages";

// Pakai retry(), bukan reset(): retry mengambil ulang data dari server, reset hanya menggambar ulang hasil yang gagal.
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <ServerErrorView onRetry={() => retry()} />;
}
