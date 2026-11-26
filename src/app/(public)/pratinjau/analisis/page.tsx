import { notFound } from "next/navigation";

import { AnalisisPreview } from "@/app/(public)/pratinjau/analisis/analisis-preview";

export default function PratinjauAnalisisPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <AnalisisPreview />;
}
