import { notFound } from "next/navigation";

import { PendukungPreview } from "@/app/(public)/pratinjau/pendukung/pendukung-preview";

export default function PratinjauPendukungPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <PendukungPreview />;
}
