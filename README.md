# AI Penguji

Simulator penguji berbasis AI untuk mahasiswa: unggah deck PDF, presentasi dengan suara, jawab pertanyaan lisan dari penguji AI, lalu terima skor per aspek beserta bukti dan saran. Sub-tema SDG 4 (Quality Education).

> Status: database dan login (langkah 3 dari 6).

## Struktur
```
src/                           aplikasi Next.js (halaman, API, lib)
tests/                         test Vitest
supabase/                      migration SQL dan uji kepemilikan
dokumen-proyek/
  01-kebutuhan-produk.md       apa yang dibangun
  02-landasan-penilaian.md     apa yang dinilai, bobot, ambang, sumber
  03-arsitektur.md             teknologi dan alur sistem
  04-database.md               tabel dan RLS
  05-kontrak-api.yaml          endpoint (OpenAPI)
  06-keamanan-dan-privasi.md
  07-rencana-pengerjaan.md     6 langkah
  08-panduan-manual.md         hal yang dikerjakan pemilik
  09-diagram.md                use case dan activity (untuk proposal)
modul-penilaian/               bobot, ambang, jenis acara, tema, role (dibaca kode)
prompt-ai/                     instruksi LLM sesuai urutan sesi
CLAUDE.md                      aturan untuk AI coding
.env.example                   daftar environment variable
```

## Teknologi
Next.js 16 · TypeScript · Tailwind · Supabase · Vercel · Groq Whisper · Google Gemini

## Menjalankan
Perlu Node.js 22 atau lebih baru.

```
npm ci
npm run dev          # http://localhost:3000
npm run lint
npm run typecheck
npm run test
npm run build
```

Endpoint saat ini: `GET /api/v1/health`, `GET /api/v1/modules`, `GET /api/v1/me`, `POST /api/v1/me/consents`.
Login memerlukan `.env.local` (salinan `.env.example`); lihat panduan manual bagian 3.
