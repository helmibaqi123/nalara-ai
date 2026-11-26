import { describe, expect, it } from "vitest";

import { GET as health } from "@/app/api/v1/health/route";
import { GET as modules } from "@/app/api/v1/modules/route";

const request = (path: string) => new Request(`http://localhost/api/v1/${path}`);

describe("GET /api/v1/health", () => {
  it("melaporkan aplikasi hidup dan database belum dikonfigurasi", async () => {
    const response = await health(request("health"), undefined);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok", db: "not_configured" });
  });
});

describe("GET /api/v1/modules", () => {
  it("mengirim isi dropdown form", async () => {
    const response = await modules(request("modules"), undefined);
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.content_version).toBeTruthy();
    expect(body.event_types).toHaveLength(6);
  });
});
