# CLAUDE.md — AI Penguji

## Proyek
Simulator penguji berbasis AI untuk mahasiswa S1/D4 (18+): unggah deck PDF, presentasi dengan suara, tanya jawab lisan dengan AI ber-role (dosen/juri/profesional/teman sebaya), laporan skor per aspek beserta bukti. **Kode menghitung semua angka; LLM hanya untuk makna** (relevansi, alur, istilah, pertanyaan, checklist boolean + bukti, saran).
Dokumen: [PRD](dokumen-proyek/01-perencanaan-produk/kebutuhan-produk-prd.md) · [Arsitektur](dokumen-proyek/02-arsitektur-dan-data/arsitektur-dan-tech-stack.md) · [Data model](dokumen-proyek/02-arsitektur-dan-data/struktur-database.md) · [API](dokumen-proyek/02-arsitektur-dan-data/kontrak-api-openapi.yaml) · [Security](dokumen-proyek/03-keamanan-dan-privasi/keamanan-dan-privasi-data.md) · [Tasks](dokumen-proyek/05-persiapan-pengembangan/daftar-tugas-pengerjaan.md) · [Test plan](dokumen-proyek/07-pengujian/rencana-pengujian.md) · Desain UI: file Figma tim (link: ____)

## Stack
Next.js 15 App Router · TypeScript strict · Tailwind · Supabase (Postgres+RLS, Auth, Storage) via `supabase-js` + `@supabase/ssr` · zod · pdfjs-dist (browser) · MediaRecorder/Web Audio · Whisper (Groq) · LLM (Gemini, abstraksi `LlmClient`) · Web Speech API · Vitest · Playwright · Sentry. Versi pasti: `package.json`.

## Struktur
- `src/app/(public|app)/` halaman; `src/app/api/v1/**/route.ts` API (tipis)
- `src/features/<fitur>/` komponen + hook client
- `src/lib/analysis/` **fungsi murni** metrik & skor (tanpa I/O)
- `src/lib/ai/` klien LLM/STT, prompt loader, skema output, cek bukti
- `src/lib/supabase/` `server.ts`, `browser.ts`, `admin.ts` (service role, `server-only`)
- `modul-penilaian/` modul tema/role/rubrik (JSON terversi) · `prompt-ai/` prompt LLM terversi
- `supabase/migrations/` SQL · `tests/{unit,integration,e2e,eval,fixtures}`

## Command
```
npm run dev          npm run build        npm run lint         npm run typecheck
npm run test         npm run test:int     npm run test:e2e     npm run eval
npm run db:start     npm run db:reset     npm run db:migrate   npm run db:types
```

## Konvensi
- File `kebab-case.ts`, komponen `PascalCase.tsx`, fungsi `camelCase`, kolom DB `snake_case`.
- Route handler: `parse (zod .strict()) → requireUser() → getOwnedSession() → panggil lib → json()`. Tidak ada logika bisnis di route.
- Error: lempar `AppError(code, status, messageId)`; `handleRoute()` memformat `{error:{code,message,request_id}}` sesuai `02-arsitektur-dan-data/kontrak-api-openapi.yaml`. Pesan user bahasa Indonesia.
- DB: tulis data sesi/hasil **hanya** via `admin.ts` dan **selalu** filter `user_id`. Baca dari client boleh via RLS.
- LLM: hanya lewat `llm.generateJson(promptId, input, schema)`; input user dibungkus `wrapData()`; kutipan dicek `verifyEvidence()`; LLM tidak pernah menghasilkan skor angka.
- Ambang & bobot dibaca dari `modul-penilaian/rubrik-dan-bobot-per-role.json`, jangan hardcode.
- Endpoint mahal wajib `withIdempotency()`.
- UI: ikuti desain di Figma (baca lewat Figma MCP bila tersedia); teks bahasa Indonesia; setiap audio punya alternatif teks; skor tidak hanya dibedakan warna.

## Definition of Done
lint, typecheck, test hijau · test baru untuk perilaku baru (dari acceptance criteria) · tidak ada `console.log` · `02-arsitektur-dan-data/kontrak-api-openapi.yaml`/`02-arsitektur-dan-data/struktur-database.md` diperbarui bila kontrak berubah · endpoint baru ikut test otorisasi · prompt berubah → `npm run eval` dijalankan & hasil dicatat.

## ATURAN KERAS
- Jangan menambah dependency tanpa izin.
- Jangan mengubah skema DB tanpa migration baru dan persetujuanku; jangan mengedit migration lama.
- Jangan membaca, mencetak, atau commit `.env*` dan secret. Repo ini **publik**.
- Jangan menonaktifkan/skip test, lint, atau typecheck agar lolos.
- Jangan mengubah file di luar scope task. Jangan refactor besar tanpa diminta.
- Jangan menghapus data (DB/Storage) kecuali dalam kode fitur hapus yang sudah disetujui.
- Jangan memanggil provider AI asli di test CI; pakai `AI_MOCK=1`.
- Jangan log teks deck, transkrip, email, atau nama.
- Jangan render output LLM sebagai HTML.

## Cara bekerja
1. Baca `dokumen-proyek/05-persiapan-pengembangan/daftar-tugas-pengerjaan.md`, ambil **satu** task. 2. Tulis rencana (Prompt 8A) dan tunggu persetujuan. 3. Test dulu, lalu implementasi minimal. 4. Jalankan lint/typecheck/test per langkah. 5. Commit kecil (Conventional Commits) setelah disetujui. 6. Spesifikasi ambigu → berhenti dan tanya. 7. Sesi panjang → tulis `dokumen-proyek/06-pengembangan/catatan-serah-terima-sesi-ai.md`.

## Wajib review manusia
Auth & middleware, `src/lib/supabase/admin.ts`, `getOwnedSession`, migration & RLS, `DELETE /me`, `internal/cleanup`, `src/lib/ai/*` + `prompt-ai/*`, security headers, kebijakan privasi.
