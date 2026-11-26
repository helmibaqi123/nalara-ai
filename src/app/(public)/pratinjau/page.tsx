// Halaman kerja frontend: tampilkan komponen dari src/components dengan data tiruan.
// Hanya bisa diakses saat development (npm run dev), tidak di situs produksi.
import { notFound } from "next/navigation";

import { mockReport, mockSlides } from "@/components/mock-data";
import { publicModules } from "@/lib/modules";

export default function PratinjauPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const modules = publicModules();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-10">
      <h1 className="text-2xl font-semibold">Pratinjau tampilan</h1>
      <p>
        Ganti isi halaman ini dengan komponenmu. Data tersedia: {modules.event_types.length} jenis acara,{" "}
        {mockSlides.length} slide tiruan, dan satu laporan tiruan ({mockReport.aspects.length} aspek).
      </p>
    </main>
  );
}
