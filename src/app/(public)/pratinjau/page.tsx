// Halaman kerja frontend: tampilkan komponen dari src/components dengan data tiruan.
// Hanya bisa diakses saat development (npm run dev), tidak di situs produksi.
import { notFound } from "next/navigation";

import { AuthPreview } from "@/app/(public)/pratinjau/auth-preview";
import { CONSENT_TEXT } from "@/lib/consent";

export default function PratinjauPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <AuthPreview consentText={CONSENT_TEXT} />;
}
