# AI Penguji

Simulator penguji berbasis AI untuk mahasiswa: unggah deck PDF, presentasi dengan suara, jawab pertanyaan lisan dari penguji AI, lalu terima skor per aspek beserta bukti dan saran. Sub-tema SDG 4 (Quality Education).

> Status: perancangan selesai, pengembangan aplikasi dimulai.

## Struktur
```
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
Diisi setelah fondasi aplikasi jadi (langkah 2).
