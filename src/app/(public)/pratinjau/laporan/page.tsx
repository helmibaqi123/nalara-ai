import { notFound } from "next/navigation";

import { LaporanPreview } from "@/app/(public)/pratinjau/laporan/laporan-preview";

export default function PratinjauLaporanPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <LaporanPreview />;
}
