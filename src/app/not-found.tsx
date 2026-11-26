import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-5 py-16">
      <h1 className="text-2xl font-semibold">Halaman tidak ditemukan</h1>
      <p>Alamatnya salah, datanya sudah dihapus, atau halaman itu bukan milikmu.</p>
      <Link href="/latihan" className="self-start rounded-lg bg-neutral-900 px-5 py-3 text-white">
        Ke halaman latihan
      </Link>
    </main>
  );
}
