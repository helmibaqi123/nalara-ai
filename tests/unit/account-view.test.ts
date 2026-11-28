import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AccountView } from "@/components/account-view";

const noop = () => {};

describe("halaman akun minimalis", () => {
  it("menampilkan profil tanpa card dan kuota navy dengan tombol butter yellow", () => {
    const html = renderToStaticMarkup(
      createElement(AccountView, {
        name: "Budi Santoso",
        email: "budi@kampus.ac.id",
        remaining: 2,
        dailyLimit: 3,
        confirmText: "",
        deleting: false,
        error: null,
        onConfirmTextChange: noop,
        onDelete: noop,
      }),
    );

    expect(html).toContain("BS");
    expect(html).toContain("Budi Santoso");
    expect(html).toContain("budi@kampus.ac.id");
    expect(html).not.toContain(">Nama<");
    expect(html).not.toContain(">Email<");

    expect(html).toContain("Sisa sesi 24 jam ini");
    expect(html).toContain("bg-navy");
    expect(html).toContain("bg-butter");
    expect(html).toContain("Mulai latihan");
    expect(html).toContain('href="/latihan"');

    expect(html).toContain("Kebijakan privasi");
    expect(html).toContain('href="/kebijakan-privasi"');
    expect(html).toContain('action="/auth/keluar"');
    expect(html).toContain("Hapus akun");
    expect(html).not.toContain('role="dialog"');
  });
});
