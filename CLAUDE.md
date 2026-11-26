# CLAUDE.md — AI Penguji

## Proyek
Simulator penguji berbasis AI untuk mahasiswa (18+): unggah deck PDF, presentasi dengan suara, tanya jawab lisan dengan penguji AI, laporan skor per aspek beserta bukti. **Kode menghitung semua angka; LLM hanya untuk makna.** Lomba SEVENT X, kategori website, tenggat submit 30 November 2026.

Dokumen: [PRD](dokumen-proyek/01-kebutuhan-produk.md) · [Landasan penilaian](dokumen-proyek/02-landasan-penilaian.md) · [Arsitektur](dokumen-proyek/03-arsitektur.md) · [Database](dokumen-proyek/04-database.md) · [API](dokumen-proyek/05-kontrak-api.yaml) · [Keamanan](dokumen-proyek/06-keamanan-dan-privasi.md) · [Rencana](dokumen-proyek/07-rencana-pengerjaan.md) · [Panduan manual](dokumen-proyek/08-panduan-manual.md)

## Stack
Next.js 16 App Router (`proxy.ts`, bukan `middleware.ts`) · TypeScript strict · Tailwind · Supabase cloud (Postgres+RLS, Auth Google, Storage) via `supabase-js` + `@supabase/ssr` · zod · pdfjs-dist (browser) · MediaRecorder/Web Audio · Groq `whisper-large-v3` · Gemini `gemini-3.5-flash-lite` · speechSynthesis · Vitest. Versi pasti: `package.json`.

## Struktur
- `src/app/(public|app)/` halaman; `src/app/api/v1/**/route.ts` API tipis
- `src/features/<fitur>/` komponen + hook
- `src/lib/analysis/` fungsi murni metrik dan skor (tanpa I/O)
- `src/lib/ai/` klien LLM/STT, pemuat prompt, skema, cek bukti
- `src/lib/supabase/` `server.ts`, `browser.ts`, `admin.ts` (secret key, `server-only`)
- `modul-penilaian/` bobot, ambang, jenis acara, tema, role · `prompt-ai/` prompt terversi
- `supabase/migrations/` SQL

## Kerja bersama frontend
Frontend dikerjakan anggota lain sesuai [contract.md](contract.md): komponen tampilan di `src/components/`, tipe bersama di `src/components/types.ts`. Backend memasang komponen itu ke `src/features/` dan `(app)`. Jangan mengubah tampilan di `src/components/` atau `types.ts` tanpa koordinasi.

## Command
```
npm run dev    npm run lint    npm run typecheck    npm run test    npm run build
```
Versi Next.js ini punya perubahan besar: baca panduan di `node_modules/next/dist/docs/` sebelum menulis kode Next.js.

## Konvensi
- File `kebab-case.ts`, komponen `PascalCase.tsx`, fungsi `camelCase`, kolom DB `snake_case`.
- Route handler: `parse (zod .strict()) → requireUser() → getOwnedSession() → lib → json()`. Tanpa logika bisnis di route.
- Verifikasi pengguna di server dengan `getUser()`, bukan `getSession()`.
- Error: `AppError(code, status, pesan)`; format sesuai `05-kontrak-api.yaml`. Pesan pengguna bahasa Indonesia.
- DB: tulis hanya via `admin.ts` dan **selalu** filter `user_id`.
- LLM hanya lewat `llm.generateJson(promptId, input, schema)`; input pengguna dibungkus tag; kutipan dicek `verifyEvidence()`; LLM tidak memberi skor angka.
- Bobot dan ambang dibaca dari `modul-penilaian/rubrik-dan-bobot.json`, jangan hardcode.
- Operasi AI memakai `Idempotency-Key`.
- UI: nyaman di HP dan desktop; teks bahasa Indonesia; audio punya alternatif teks; skor tidak hanya dibedakan warna.

## Definition of Done
lint, typecheck, test hijau · test untuk perilaku baru · tidak ada `console.log` · dokumen diperbarui bila kontrak berubah.

## ATURAN KERAS
- Jangan menambah dependency tanpa izin. Sudah disetujui (beserta paket pendukungnya): `next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `eslint`, `zod`, `vitest`, `@supabase/supabase-js`, `@supabase/ssr`, CLI `supabase`, `pdfjs-dist`, `groq-sdk`, `@google/genai`.
- Jangan mengubah skema DB tanpa migration baru dan persetujuan; jangan mengedit migration lama.
- Jangan membaca, mencetak, atau commit `.env*` (kecuali `.env.example`) dan secret. Repo ini **publik**.
- Jangan menonaktifkan test, lint, atau typecheck agar lolos.
- Jangan mengubah file di luar scope langkah. Jangan refactor besar tanpa diminta.
- Jangan memanggil provider AI asli di test (`AI_MOCK=1`).
- Jangan log teks deck, transkrip, email, atau nama.
- Jangan render output LLM sebagai HTML.
- Commit dan push hanya bila diminta.

## Cara bekerja
1. Kerjakan satu langkah di `07-rencana-pengerjaan.md`, laporkan, tunggu sebelum lanjut.
2. Untuk setiap hal yang hanya bisa dilakukan pemilik, berikan langkah detail (perbarui `08-panduan-manual.md`).
3. Jawab sebatas yang diminta. Spesifikasi ambigu → tanya.

## Wajib review manusia
Auth dan `proxy.ts`, `lib/supabase/admin.ts`, `getOwnedSession`, migration dan RLS, hapus akun, `internal/cleanup`, `lib/ai/*` dan `prompt-ai/*`, security headers, kebijakan privasi.
