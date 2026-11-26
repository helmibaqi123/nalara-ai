// Navigasi sederhana halaman yang butuh login.
import Image from "next/image";
import Link from "next/link";

export function AppNav() {
  return (
    <nav aria-label="Navigasi" className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <Link href="/" aria-label="AI Penguji, beranda">
        <Image src="/logo.png" alt="" width={36} height={36} />
      </Link>
      <Link href="/latihan" className="py-2 underline">Latihan baru</Link>
      <Link href="/riwayat" className="py-2 underline">Riwayat</Link>
      <Link href="/akun" className="py-2 underline">Akun</Link>
    </nav>
  );
}
