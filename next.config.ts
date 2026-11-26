import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Instruksi untuk AI cukup satu file (CLAUDE.md); jangan buat AGENTS.md otomatis.
  agentRules: false,
  turbopack: {
    rules: {
      "*.css": {
        // CSS Modules memakai pemroses bawaan Next.js agar ekspor kelas tetap tersedia.
        condition: { not: { path: "*.module.css" } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
