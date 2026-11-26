import Link from "next/link";

import { publicModules } from "@/lib/modules";

export default function Home() {
  const { event_types: eventTypes } = publicModules();

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-5 py-12 sm:py-20">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold sm:text-4xl">AI Penguji</h1>
        <p className="text-lg text-neutral-700">
          Latihan presentasi dan tanya jawab dengan penguji AI, lengkap dengan skor per aspek
          beserta buktinya.
        </p>
      </header>

      <Link href="/latihan" className="self-start rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white">
        Mulai latihan
      </Link>

      <section aria-labelledby="jenis-acara" className="flex flex-col gap-3">
        <h2 id="jenis-acara" className="text-xl font-medium">
          Jenis acara yang bisa dilatih
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {eventTypes.map((eventType) => (
            <li key={eventType.id} className="rounded-lg border border-neutral-300 px-4 py-3">
              {eventType.label}
            </li>
          ))}
        </ul>
      </section>

      <footer className="flex flex-wrap gap-x-4 gap-y-1 text-neutral-600">
        <span>Alat latihan, bukan penilaian resmi.</span>
        <Link href="/kebijakan-privasi" className="underline">
          Kebijakan privasi
        </Link>
      </footer>
    </main>
  );
}
