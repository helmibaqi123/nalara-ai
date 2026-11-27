// Kerangka semua halaman setelah login: navigasi lalu isi halaman. Lebar isi sama dengan halaman desain frontend.
import type { AppShellViewProps } from "@/components/types";
import { AppNavbar } from "@/components/dashboard/app-navbar";

export function AppShellView({ children }: AppShellViewProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <AppNavbar />
      <main className="mx-auto flex w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] flex-1 flex-col gap-8 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
