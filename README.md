# AI Penguji

Simulator penguji berbasis AI untuk mahasiswa: unggah deck PDF, presentasi dengan suara, jawab pertanyaan lisan dari penguji AI, lalu terima skor per aspek beserta bukti dan saran. Sub-tema SDG 4 (Quality Education).

> Status: unggah deck dan rekam presentasi (langkah 4a dari 6).

## Struktur
```
src/                           aplikasi Next.js (halaman, API, lib, components)
contract.md                    aturan kerja frontend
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

Endpoint saat ini: `GET /api/v1/health`, `GET /api/v1/modules`, `GET /api/v1/me`, `POST /api/v1/me/consents`, `POST /api/v1/sessions`, `GET /api/v1/sessions/{id}`, `POST .../deck`, `POST .../recordings`.
Login memerlukan `.env.local` (salinan `.env.example`); lihat panduan manual bagian 3.

## Landing page

Halaman `/` menggunakan komponen di `src/components/landing/`. Token warna, tipografi,
spasi, dan radius ada di `src/app/globals.css`; tata letak landing di `landing.module.css`.
Loader Tailwind di `next.config.ts` mengecualikan `*.module.css` agar ekspor nama kelas
CSS Modules tetap ditangani oleh Next.js.
Font Bricolage Grotesque ExtraBold, Plus Jakarta Sans, dan Fraunces Italic disajikan lokal
melalui `next/font/local`, dengan lisensi OFL masing-masing di `public/fonts/`.

`ParticleWave` menggunakan Canvas 2D dan menerima props `colors`, `speed` (default `0.65`),
`density`, dan `amplitude`. Animasi berjalan otomatis, mengikuti `prefers-reduced-motion`,
mengurangi kepadatan pada layar kecil, serta berhenti saat di luar viewport atau tab
tersembunyi. `public/wave-fallback.svg` tampil ketika JavaScript atau Canvas tidak tersedia.
Visual ini dekoratif dan tidak mengakses mikrofon.

Navigasi menggunakan rute `/masuk`, `/latihan`, dan `/kebijakan-privasi` yang sudah ada.
Pilihan enam jenis acara tetap berasal dari `publicModules()`. Label "Coba akun demo"
dipertahankan dari desain; tombol memberi tahu bahwa deck contoh belum tersedia,
sesuai PRD yang tidak menyediakan akun demo bersandi. Syarat layanan juga menampilkan
pemberitahuan, tanpa membuat rute atau dokumen hukum baru. Tempo bicara ditandai sebagai
informasi, kata penambal sebagai perkiraan, dan jeda dibatasi pada jeda sebelum menjawab.

Referensi visual lokal: `dokumen-proyek/design/Design System.png` dan
`dokumen-proyek/design/Desktop 1440@2x.png`. Preview particle-wave yang disebut dalam brief
belum tersedia sebagai berkas; bentuk gelombang mengikuti spesifikasi tertulis.
