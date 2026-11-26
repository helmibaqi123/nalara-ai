import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Instruksi untuk AI cukup satu file (CLAUDE.md); jangan buat AGENTS.md otomatis.
  agentRules: false,
  // Prompt dibaca dari disk saat berjalan; pastikan ikut terbawa ke fungsi server.
  outputFileTracingIncludes: {
    "/api/v1/**": ["./prompt-ai/*.md"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
