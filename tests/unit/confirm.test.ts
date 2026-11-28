import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/latihan",
  useRouter: () => ({ push: vi.fn() }),
}));

import { ConfirmProvider, useConfirmNavigation } from "@/components/confirm/confirm-provider";
import { AppNavbar } from "@/components/dashboard/app-navbar";

function GuardProbe() {
  const nav = useConfirmNavigation();
  return createElement("span", { "data-has-guard": String(nav.hasActiveLeaveGuard()) });
}

describe("modal konfirmasi & perlindungan progres Nalara", () => {
  it("ConfirmProvider merender anak komponen tanpa blokir dan aman saat tidak ada dialog aktif", () => {
    const html = renderToStaticMarkup(createElement(ConfirmProvider, null, createElement(GuardProbe)));
    expect(html).toContain('data-has-guard="false"');
    expect(html).not.toContain('role="alertdialog"');
  });

  it("AppNavbar dapat dirender bersih bersama ConfirmProvider untuk mencegat navigasi saat ada progres aktif", () => {
    const html = renderToStaticMarkup(createElement(ConfirmProvider, null, createElement(AppNavbar)));
    expect(html).toContain('href="/latihan"');
    expect(html).toContain('href="/riwayat"');
    expect(html).toContain('href="/akun"');
  });
});
