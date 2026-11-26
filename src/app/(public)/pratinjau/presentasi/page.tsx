import { notFound } from "next/navigation";

import { PresentasiPreview } from "@/app/(public)/pratinjau/presentasi/presentasi-preview";

export default function PratinjauPresentasiPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <PresentasiPreview />;
}
