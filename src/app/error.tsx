"use client";

// Halaman saat terjadi kesalahan tak terduga. Rincian error tidak ditampilkan ke pengguna.
import Link from "next/link";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-5 py-16">
      <h1 className="text-2xl font-semibold">Terjadi kesalahan</h1>
      <p>Maaf, halaman ini gagal dimuat. Coba lagi sebentar lagi.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="rounded-lg bg-neutral-900 px-5 py-3 text-white">
          Coba lagi
        </button>
        <Link href="/" className="rounded-lg border border-neutral-400 px-5 py-3">
          Ke beranda
        </Link>
      </div>
    </main>
  );
}
