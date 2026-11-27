import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Supabase dipanggil langsung dari browser (login dan unggah rekaman).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : "https://*.supabase.co";

// Tanpa nonce (lihat panduan CSP Next.js); 'wasm-unsafe-eval' untuk pembaca gambar pdf.js.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data: blob:",
  `connect-src 'self' ${supabaseOrigin}${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  // Instruksi untuk AI cukup satu file (CLAUDE.md); jangan buat AGENTS.md otomatis.
  agentRules: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  // Prompt dibaca dari disk saat berjalan; pastikan ikut terbawa ke fungsi server.
  outputFileTracingIncludes: {
    "/api/v1/**": ["./prompt-ai/*.md"],
  },
  turbopack: {
    rules: {
      "*.css": {
        // CSS Modules memakai pemroses bawaan Next.js; tanpa ini nama kelasnya hilang tanpa error.
        condition: { not: { path: "*.module.css" } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
