import { notFound } from "next/navigation";

import { CekDeckPreview } from "@/app/(public)/pratinjau/cek-deck/cek-deck-preview";

export default function PratinjauCekDeckPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <CekDeckPreview />;
}
