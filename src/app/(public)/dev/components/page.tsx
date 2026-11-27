import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ComponentPlayground } from "./component-playground";

export const metadata: Metadata = {
  title: "Component Playground (Dev) — nalara.",
  robots: { index: false, follow: false },
};

export default function DevComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <ComponentPlayground />;
}
