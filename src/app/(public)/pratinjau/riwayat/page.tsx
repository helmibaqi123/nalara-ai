import { notFound } from "next/navigation";

import { RiwayatPreview } from "@/app/(public)/pratinjau/riwayat/riwayat-preview";

export default function PratinjauRiwayatPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <RiwayatPreview />;
}
