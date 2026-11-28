import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AuthSplitLayout } from "@/components/auth-split-layout";

describe("panel kiri AuthSplitLayout", () => {
  it("menampilkan logo resmi Nalara, sorotan Fraunces italic butter pada kata berlatih., dan deskripsi singkat tanpa badge penguji", () => {
    const html = renderToStaticMarkup(
      createElement(AuthSplitLayout, null, createElement("div", null, "Konten kanan")),
    );

    expect(html).toContain('src="/_next/image?url=%2Flogo.png');
    expect(html).toContain("nalara");
    expect(html).toContain("justify-between");
    expect(html).toContain('<em class="font-serif font-semibold italic text-butter">berlatih.</em>');
    expect(html).not.toContain("Pilihan penguji AI");
    expect(html).not.toContain("Teman sebaya");
    expect(html).toContain("Latih presentasimu dengan suara dan hadapi tanya jawab penguji AI.");
    expect(html).toContain("lg:w-[43%]");
  });
});
