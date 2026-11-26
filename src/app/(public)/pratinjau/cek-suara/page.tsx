import { notFound } from "next/navigation";

import { CekSuaraPreview } from "@/app/(public)/pratinjau/cek-suara/cek-suara-preview";

export default function PratinjauCekSuaraPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <CekSuaraPreview />;
}
