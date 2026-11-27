// Uji coba manual ke penyedia AI asli (memakai kuota). Tidak ikut `npm run test`.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": path("./src"), "server-only": path("./tests/stubs/server-only.ts") },
  },
  test: {
    environment: "node",
    include: ["scripts/**/*.trial.ts"],
    testTimeout: 600_000,
    env: { AI_MOCK: "0" },
  },
});
