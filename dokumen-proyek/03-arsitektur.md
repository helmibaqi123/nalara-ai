# Arsitektur dan Teknologi — Nalara

> Disetujui 26 Nov 2026. Satu aplikasi Next.js.

## 1. Teknologi
| Lapisan | Pilihan | Catatan |
|---|---|---|
| Aplikasi | Next.js 16 (App Router), TypeScript strict, Tailwind | `middleware.ts` kini `proxy.ts` |
| Hosting | Vercel Hobby | Fungsi maks. 300 dtk, body maks. 4,5 MB |
| Data | Supabase (region Singapura): Postgres + RLS, Auth, Storage | Proyek cloud untuk dev, tanpa Docker. Gratis: dijeda setelah 1 minggu tidak aktif |
| Login | Supabase Auth, Google saja | Scope dasar: email, profil |
| Deck | `pdfjs-dist` di browser | PDF tidak diunggah |
| Rekam | MediaRecorder + Web Audio | webm/opus; mp4 di Safari |
| Suara → teks | Groq `whisper-large-v3` | `verbose_json`, waktu per kata, file ≤ 25 MB |
| LLM | Google `gemini-3.5-flash-lite` (tier gratis) lewat Interactions API, `store: false` | ID model dipatok, jangan alias `latest`; `thinking_level` per prompt |
| Suara penguji | `speechSynthesis` `id-ID` | Teks selalu tampil |
| Validasi, test | zod, Vitest | |

Dua penyedia dipilih agar kuota terbagi dan rekaman suara hanya diterima Groq (tidak dipakai melatih model). Versi model diganti lewat `LLM_MODEL` dan `STT_MODEL`; panggilan ke penyedia terpusat di `lib/ai/llm.ts` dan `lib/ai/stt.ts`.

## 2. Diagram
```
BROWSER (HP dan desktop)
  Form · pdf.js · MediaRecorder · speechSynthesis · Laporan
     |                                  |
     | teks slide, waktu pindah slide   | audio (signed upload URL)
     v                                  v
VERCEL: Next.js /api/v1  <---------->  SUPABASE
  validasi + cek kepemilikan             Auth (Google)
  lib/analysis  (semua angka)            Postgres + RLS
  lib/ai        (klien + cek bukti)      Storage (audio sementara)
  modul-penilaian/ + prompt-ai/
     |               |
     v               v
  Groq (STT)      Gemini (LLM)
```

## 3. Flow dan panggilan AI
| Tahap | Browser | Server | Aspek |
|---|---|---|---|
| Cek deck | pdf.js: teks, judul, ukuran huruf | metrik slide; **LLM-1** `deck-review` | keterbacaan, struktur |
| Presentasi | rekam, `slide_events`, timer | – | – |
| Analisis | unggah audio | STT → hapus audio → metrik → **LLM-2** `presentation-review` → **LLM-3** `question-plan` | struktur, waktu, cakupan, bahasa, terpaku, penambal |
| Tanya jawab | TTS, rekam jawaban | STT → jeda → **LLM-4** `answer-eval` | ketepatan, penguasaan, cara, kesigapan |
| Laporan | tampilkan | skor (kode) → **LLM-5** `advice` → hapus teks deck | semua |

Kira-kira 8–12 panggilan LLM dan 4–9 panggilan STT per sesi.

## 4. Aturan AI
- Keluaran JSON dipaksa mengikuti skema oleh penyedia lalu divalidasi zod; 1 kali coba ulang; jika tetap gagal, bagian itu `failed` dan sisanya jalan.
- Kode (bukan LLM) menentukan: jumlah pertanyaan dan sanggahan, boleh tidaknya pertanyaan lanjutan, urutan prioritas saran, temuan salam, dan penilaian jawaban kosong.
- Kode menolak keluaran dengan angka yang tidak ada di slide atau ucapan, id susunan yang tidak lengkap, atau temuan yang wajib ditanyakan tetapi tidak ditanyakan.
- Data pengguna: tanda `<` dan `>` diganti sebelum disisipkan; substitusi `{{...}}` satu kali saja; baris berisi perintah untuk AI dibuang, dan pengingat diletakkan setelah data.
- Sanggahan adalah field wajib di skema keluaran, bukan sekadar instruksi.
- Kutipan yang disimpan adalah teks asli transkrip, bukan tulisan ulang model.
- Gangguan layanan (waktu habis, 5xx, 429) membuat langkah diulang pengguna; hanya jawaban yang tidak terbaca yang boleh dilewati.
- Uji prompt dengan penyedia asli: `npm run coba-ai` (data karangan, memakai kuota).
- Transkrip saat hening bisa berisi kalimat karangan Whisper; segmen berkeyakinan rendah dibuang sebelum dinilai.
- Kutipan bukti dicocokkan kode dengan transkrip (fuzzy ≥ 0,85).
- Temperature 0–0,4 sesuai front-matter prompt.
- LLM tidak memberi skor angka, tidak punya tool.
- Isi pengguna dibungkus tag dan diperlakukan sebagai data.
- Tidak mengirim email, nama, atau user ID ke penyedia AI.
- 429 (kuota habis): coba ulang dengan jeda, lalu pesan ramah.
- Panggilan dicatat di `api_usage` (tanpa isi).

## 5. Struktur folder
```
src/
  app/(public)/      beranda, masuk, kebijakan-privasi
  app/(app)/         persetujuan, latihan, sesi/[id], riwayat, riwayat/[id], akun
  app/api/v1/        route handler (tipis)
  features/          komponen + hook per fitur
  lib/analysis/      FUNGSI MURNI: metrik dan skor
  lib/ai/            llm, stt, prompts, schemas, evidence, tasks/
  lib/supabase/      server, browser, admin (server-only)
  lib/               env, errors, logger, modules, quota
  proxy.ts           refresh sesi, proteksi rute
modul-penilaian/     bobot, ambang, jenis acara, tema, role
prompt-ai/           prompt terversi
supabase/migrations/ SQL
```

## 6. Pola
- Route handler: `parse (zod strict) → requireUser → cek kepemilikan → lib → respons`.
- Logika di `lib/`, bisa dites tanpa HTTP.
- Rekaman: presentasi ≤ 18 menit (target 15 + 3).
- Operasi AI memakai `Idempotency-Key`.

## 7. Ditunda
Provider cadangan, Sentry, grafik statistik, set evaluasi LLM besar, e2e Playwright, antrean job, streaming.
