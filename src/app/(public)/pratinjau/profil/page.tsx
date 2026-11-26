import { notFound } from "next/navigation";

import { ProfilPreview } from "@/app/(public)/pratinjau/profil/profil-preview";

export default function PratinjauProfilPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <ProfilPreview />;
}
