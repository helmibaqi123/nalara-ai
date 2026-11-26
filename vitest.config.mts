import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": path("./src"), "server-only": path("./tests/stubs/server-only.ts") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Test tidak boleh memanggil penyedia AI asli, apa pun isi environment komputer.
    env: { AI_MOCK: "1", GEMINI_API_KEY: "", GROQ_API_KEY: "" },
  },
});
