import Image from "next/image";
import Link from "next/link";

import { HistoryList } from "@/features/history/history-list";
import { publicModules } from "@/lib/modules";

export default function RiwayatPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-10">
      <nav aria-label="Navigasi" className="flex flex-wrap items-center gap-4">
        <Image src="/logo.png" alt="" width={36} height={36} />
        <Link href="/latihan" className="underline">
          Latihan baru
        </Link>
      </nav>
      <HistoryList eventTypes={publicModules().event_types} />
    </main>
  );
}
