import { notFound } from "next/navigation";

import { LatihanBaruPreview } from "@/app/(public)/pratinjau/latihan-baru/latihan-baru-preview";
import { publicModules } from "@/lib/modules";

export default function PratinjauLatihanBaruPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const m = publicModules();
  return <LatihanBaruPreview eventTypes={m.event_types} roles={m.roles} themes={m.themes} />;
}
