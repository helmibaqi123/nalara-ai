import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { parseEnv } from "@/lib/env";
import { AppError, handleRoute } from "@/lib/errors";
import { formatLog } from "@/lib/logger";

const request = new Request("http://localhost/api");

afterEach(() => vi.restoreAllMocks());

describe("parseEnv", () => {
  it("menganggap string kosong belum diisi dan memakai nilai bawaan", () => {
    const env = parseEnv({ GROQ_API_KEY: "", LLM_MODEL: "" });
    expect(env.GROQ_API_KEY).toBeUndefined();
    expect(env.LLM_MODEL).toBe("gemini-3.5-flash-lite");
  });

  it("menyebut nama variabel yang salah tanpa nilainya", () => {
    expect(() => parseEnv({ CRON_SECRET: "rahasia-pendek" })).toThrow("CRON_SECRET");
    expect(() => parseEnv({ CRON_SECRET: "rahasia-pendek" })).not.toThrow("rahasia-pendek");
  });
});

describe("handleRoute", () => {
  const run = async (error: Error) => {
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const response = await handleRoute("GET /uji", () => {
      throw error;
    })(request, undefined);
    return { status: response.status, body: await response.json() };
  };

  it("memakai status dan pesan dari AppError", async () => {
    const { status, body } = await run(new AppError("NOT_FOUND", "Sesi tidak ditemukan."));
    expect(status).toBe(404);
    expect(body.error).toMatchObject({ code: "NOT_FOUND", message: "Sesi tidak ditemukan." });
    expect(body.error.request_id).toBeTruthy();
  });

  it("mengubah error validasi menjadi 400", async () => {
    const invalid = z.string().safeParse(1);
    const { status, body } = await run(invalid.error as Error);
    expect(status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("tidak membocorkan detail error yang tidak terduga", async () => {
    const { status, body } = await run(new Error("password database salah"));
    expect(status).toBe(500);
    expect(JSON.stringify(body)).not.toContain("password");
  });
});

describe("formatLog", () => {
  it("membuang field yang tidak diizinkan", () => {
    const fields = { route: "GET /x", transcript: "isi rahasia" } as Record<string, string>;
    const line = formatLog("info", "uji", fields);
    expect(line).toContain("GET /x");
    expect(line).not.toContain("isi rahasia");
  });
});
