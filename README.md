# AI Penguji

Simulator penguji berbasis AI untuk mahasiswa (18+): unggah deck PDF, presentasi dengan suara, jawab pertanyaan lisan dari penguji AI, lalu terima skor per aspek beserta bukti dan saran. Sub-tema SDG 4 (Quality Education).

Situs: https://pitchlab-ai-two.vercel.app · Alat latihan, bukan penilaian resmi. Tampilan masih sementara.

## Fitur
- Masuk dengan Google; persetujuan 18+ dan pemrosesan data sebelum sesi pertama.
- Pilih jenis acara, role penguji, tema, dan durasi. Teks slide diambil di browser; file PDF tidak diunggah. Tersedia deck contoh.
- Presentasi dengan suara, lalu tanya jawab lisan (maksimal 2 menit per jawaban) termasuk pertanyaan susulan.
- Laporan: skor total dan per aspek, bukti (kutipan, menit, nomor slide), saran, dan transkrip.
- Riwayat per latihan: ulangi latihan dengan saran sebelumnya, ganti nama, cari, hapus latihan atau akun.

## Prinsip penilaian
- **Kode menghitung semua angka; AI hanya menangani makna.** Bobot dan ambang ada di `modul-penilaian/`.
- Kutipan yang dihasilkan AI dicocokkan dengan transkrip; yang tidak ada dibuang.
- Isi deck dan ucapan diperlakukan sebagai data, bukan instruksi.

## Teknologi
Next.js 16 · TypeScript · Tailwind · Supabase (Postgres + RLS, Auth, Storage) · Vercel · Groq Whisper · Google Gemini · pdf.js · Vitest

## Struktur
```
src/                           aplikasi Next.js (halaman, API, lib, components)
tests/                         test Vitest
supabase/                      migration SQL dan uji kepemilikan
modul-penilaian/               bobot, ambang, jenis acara, tema, role (dibaca kode)
prompt-ai/                     instruksi LLM sesuai urutan sesi
scripts/                       cek key AI, uji coba prompt, pembuat deck contoh
dokumen-proyek/
  01-kebutuhan-produk.md       apa yang dibangun
  02-landasan-penilaian.md     apa yang dinilai, bobot, ambang, sumber
  03-arsitektur.md             teknologi dan alur sistem
  04-database.md               tabel dan RLS
  05-kontrak-api.yaml          endpoint (OpenAPI)
  06-keamanan-dan-privasi.md
  07-rencana-pengerjaan.md
  08-panduan-manual.md         hal yang dikerjakan pemilik
  09-diagram.md                use case dan activity
contract.md                    aturan kerja frontend
CLAUDE.md                      aturan untuk AI coding
.env.example                   daftar environment variable
```

## Menjalankan
Perlu Node.js 22 atau lebih baru dan satu proyek Supabase.

1. `npm ci`
2. Salin `.env.example` menjadi `.env.local`, lalu isi.
3. Terapkan semua file di `supabase/migrations/` secara berurutan (SQL Editor atau Supabase CLI).
4. Aktifkan login Google ([panduan manual](dokumen-proyek/08-panduan-manual.md) bagian 3).
5. `npm run dev`, buka http://localhost:3000.

Key Gemini dan Groq ada di panduan manual bagian 4. Dengan `AI_MOCK=1` alur bisa dicoba tanpa key AI.

```
npm run lint
npm run typecheck
npm run test         # selalu memakai AI tiruan
npm run build
npm run coba-ai      # mencoba prompt asli dengan data karangan (memakai kuota)
```

Pembersihan data sementara berjalan sekali sehari lewat Vercel Cron (`vercel.json`) dan memerlukan `CRON_SECRET`.

## API
Semua endpoint ada di [05-kontrak-api.yaml](dokumen-proyek/05-kontrak-api.yaml).

## Privasi
Rekaman dihapus setelah ditranskripsi. Teks slide dan transkrip dinilai oleh Google Gemini pada layanan gratis, yang dapat memakai data tersebut; jangan unggah materi rahasia. Rincian: halaman `/kebijakan-privasi`.
