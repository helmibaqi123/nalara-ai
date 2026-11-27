"use client";

// Halaman saat terjadi kesalahan tak terduga. Rincian error tidak ditampilkan ke pengguna.
import { ServerErrorView } from "@/components/support/status-pages";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <ServerErrorView onRetry={() => retry()} />;
}
