import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET as getMeRoute } from "@/app/api/v1/me/route";
import { POST as postConsents } from "@/app/api/v1/me/consents/route";
import { requireUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { AppError } from "@/lib/errors";
import { isPublicPath } from "@/lib/routes";
import { createAdminClient } from "@/lib/supabase/admin";

vi.mock("@/lib/auth", () => ({ requireUser: vi.fn(), getOptionalUser: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));

type Query = { table: string; filters: [string, unknown][]; upserted?: unknown[] };
type Rows = Record<string, unknown[]>;

// Database tiruan yang mencatat setiap query beserta filternya.
function fakeDb(rows: Rows) {
  const queries: Query[] = [];
  const db = {
    from(table: string) {
      const query: Query = { table, filters: [] };
      queries.push(query);
      const chain = {
        select: () => chain,
        gte: () => chain,
        order: () => chain,
        eq(column: string, value: unknown) {
          query.filters.push([column, value]);
          return chain;
        },
        maybeSingle: async () => ({ data: rows[table]?.[0] ?? null, error: null }),
        upsert: async (values: unknown[]) => {
          query.upserted = values;
          return { error: null };
        },
        then: (resolve: (value: unknown) => void) => resolve({ data: rows[table] ?? [], error: null }),
      };
      return chain;
    },
  };
  vi.mocked(createAdminClient).mockReturnValue(db as unknown as ReturnType<typeof createAdminClient>);
  return queries;
}

const user = { id: "user-a", email: "a@example.invalid" };
const profile = { display_name: "Pengguna A", daily_session_quota: 3 };
const bothConsents = [{ kind: "age_18" }, { kind: "data_processing" }];

const consentRequest = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/v1/me/consents", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
const validBody = { age_18: true, data_processing: true, version: CONSENT_VERSION };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(process.stderr, "write").mockReturnValue(true);
  vi.mocked(requireUser).mockResolvedValue(user);
});

describe("isPublicPath (AC-1)", () => {
  it("hanya membuka beranda, masuk, kebijakan, dan rute auth", () => {
    for (const path of ["/", "/masuk", "/kebijakan-privasi", "/auth/callback", "/api/v1/health"]) {
      expect(isPublicPath(path)).toBe(true);
    }
    for (const path of ["/latihan", "/persetujuan", "/sesi/123", "/riwayat", "/masuk/lain"]) {
      expect(isPublicPath(path)).toBe(false);
    }
  });
});

describe("pratinjau desain", () => {
  it("terbuka saat development tetapi tertutup di produksi", () => {
    expect(isPublicPath("/pratinjau")).toBe(true);
    expect(isPublicPath("/pratinjau-rahasia")).toBe(false);
    vi.stubEnv("NODE_ENV", "production");
    expect(isPublicPath("/pratinjau")).toBe(false);
    vi.unstubAllEnvs();
  });
});

describe("GET /api/v1/me", () => {
  it("menolak pengunjung yang belum masuk", async () => {
    vi.mocked(requireUser).mockRejectedValue(new AppError("UNAUTHENTICATED", "Silakan masuk."));
    const response = await getMeRoute(new Request("http://localhost/api/v1/me"), undefined);
    expect(response.status).toBe(401);
    expect(createAdminClient).not.toHaveBeenCalled();
  });

  it("selalu memfilter data berdasarkan pemiliknya (AC-20)", async () => {
    const queries = fakeDb({ profiles: [profile], consents: bothConsents });
    const response = await getMeRoute(new Request("http://localhost/api/v1/me"), undefined);

    expect(await response.json()).toMatchObject({ id: "user-a", consent_complete: true });
    expect(queries).toHaveLength(3);
    for (const query of queries) {
      const column = query.table === "profiles" ? "id" : "user_id";
      expect(query.filters).toContainEqual([column, "user-a"]);
    }
  });

  it("menandai persetujuan belum lengkap dan kuota habis", async () => {
    const created_at = "2026-11-27T01:00:00.000Z";
    fakeDb({
      profiles: [profile],
      consents: [{ kind: "age_18" }],
      api_usage: [{ created_at }, { created_at }, { created_at }],
    });
    const body = await (await getMeRoute(new Request("http://localhost/api/v1/me"), undefined)).json();

    expect(body.consent_complete).toBe(false);
    expect(body.quota).toEqual({ daily_limit: 3, used_last_24h: 3, resets_at: "2026-11-28T01:00:00.000Z" });
  });
});

describe("POST /api/v1/me/consents", () => {
  it("mencatat dua persetujuan atas nama pengguna yang masuk", async () => {
    const queries = fakeDb({ profiles: [profile], consents: bothConsents });
    const response = await postConsents(consentRequest(validBody), undefined);

    expect(response.status).toBe(200);
    expect(queries.find((q) => q.upserted)?.upserted).toEqual([
      { user_id: "user-a", kind: "age_18", version: CONSENT_VERSION },
      { user_id: "user-a", kind: "data_processing", version: CONSENT_VERSION },
    ]);
  });

  it.each([
    ["usia belum dicentang", { ...validBody, age_18: false }],
    ["field tambahan", { ...validBody, user_id: "user-b" }],
    ["versi lama", { ...validBody, version: "2020-v0" }],
  ])("menolak %s", async (_label, body) => {
    const queries = fakeDb({ profiles: [profile] });
    const response = await postConsents(consentRequest(body), undefined);
    expect(response.status).toBe(400);
    expect(queries).toHaveLength(0);
  });

  it("menolak permintaan dari situs lain", async () => {
    const queries = fakeDb({ profiles: [profile] });
    const response = await postConsents(
      consentRequest(validBody, { origin: "https://jahat.example" }),
      undefined,
    );
    expect(response.status).toBe(403);
    expect(queries).toHaveLength(0);
  });
});
