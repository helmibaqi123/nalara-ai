// Kerangka semua halaman setelah login: navigasi lalu isi halaman.
import type { AppShellViewProps } from "@/components/types";
import { AppNavbar } from "@/components/dashboard/app-navbar";

export function AppShellView({ children }: AppShellViewProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <AppNavbar />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">{children}</main>
    </div>
  );
}
