"use client";

// Halaman saat terjadi kesalahan tak terduga. Rincian error tidak ditampilkan ke pengguna.
import { ServerErrorView } from "@/components/support/status-pages";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ServerErrorView onRetry={() => reset()} />;
}
