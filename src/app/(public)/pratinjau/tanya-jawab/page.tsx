import { notFound } from "next/navigation";

import { TanyaJawabPreview } from "@/app/(public)/pratinjau/tanya-jawab/tanya-jawab-preview";

export default function PratinjauTanyaJawabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <TanyaJawabPreview />;
}
