import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nalara — Latihan presentasi dan tanya jawab dengan penguji AI",
  description: "Latihan presentasi dan tanya jawab dengan penguji AI.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-dvh bg-white text-neutral-900 antialiased">{children}</body>
    </html>
  );
}
