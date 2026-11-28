import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";

import { ConfirmProvider } from "@/components/confirm/confirm-provider";
import { TopProgressBar } from "@/components/loading";
import { ToastProvider } from "@/components/toast";

import "./globals.css";

const bricolage = localFont({
  src: "../../public/fonts/bricolage-grotesque-extrabold.woff2",
  weight: "800",
  display: "swap",
  variable: "--font-bricolage",
});
const jakarta = localFont({
  src: "../../public/fonts/plus-jakarta-sans.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-jakarta",
});
const fraunces = localFont({
  src: "../../public/fonts/fraunces-italic.woff2",
  weight: "600",
  style: "italic",
  display: "swap",
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  title: "Nalara — Latihan presentasi dan tanya jawab dengan penguji AI",
  description: "Latihan presentasi dan tanya jawab dengan penguji AI.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${bricolage.variable} ${jakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh antialiased">
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <ToastProvider>
          <ConfirmProvider>{children}</ConfirmProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
