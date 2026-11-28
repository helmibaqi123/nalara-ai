<div align="center">

<img src="public/logo.png" alt="Logo nalara ai" width="96" />

# nalara ai

**Latih bicara, sampaikan karya.**

Simulator penguji berbasis AI untuk mahasiswa: presentasi dengan suara,<br/>
jawab pertanyaan lisan dari penguji AI, lalu terima laporan skor beserta buktinya.

[![Coba sekarang](https://img.shields.io/badge/Coba_sekarang-nalara--ai.vercel.app-3B5183?style=for-the-badge)](https://nalara-ai.vercel.app)
[![SDG 4](https://img.shields.io/badge/SDG_4-Quality_Education-833514?style=for-the-badge)](https://sdgs.un.org/goals/goal4)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Groq](https://img.shields.io/badge/Groq_Whisper-F55036?style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)

</div>

> [!NOTE]
> nalara ai adalah **alat latihan**, bukan penilaian resmi. Untuk pengguna 18+.

---

## ✨ Cara kerjanya

```mermaid
flowchart LR
    A["📄 Unggah deck<br/>PDF"] --> B["🔍 Cek deck<br/>kepadatan & tema"]
    B --> C["🎙️ Cek suara"]
    C --> D["🗣️ Presentasi<br/>dengan suara"]
    D --> E["💬 Tanya jawab<br/>lisan"]
    E --> F["📊 Laporan<br/>skor + bukti"]
```

## 🎯 Fitur

| | Fitur | Isinya |
|:--:|---|---|
| 🧑‍🏫 | **4 gaya penguji** | Dosen, juri lomba, profesional, teman sebaya. Masing-masing punya gaya bertanya sendiri. |
| 📄 | **Cek deck** | Kepadatan teks, ukuran huruf, alur, dan kesesuaian tema. Format PDF (PPT/PPTX diekspor ke PDF dulu). Teks diambil di browser, jadi filenya tidak diunggah. |
| 🎙️ | **Presentasi & tanya jawab lisan** | Rekam presentasi, lalu jawab pertanyaan (maks. 2 menit per jawaban), termasuk pertanyaan lanjutan. |
| 📊 | **Laporan lengkap** | Skor total & per aspek, bukti berupa kutipan + menit + nomor slide, saran, dan transkrip. |
| 🗂️ | **Riwayat** | Ulangi latihan dengan saran sebelumnya, ganti nama, cari, hapus latihan atau akun. |
| 🧪 | **Deck contoh** | Bisa langsung mencoba tanpa menyiapkan deck sendiri. |

## ⚖️ Prinsip penilaian

> [!IMPORTANT]
> **Kode menghitung semua angka. AI hanya menangani makna.**

- 🔢 Bobot dan ambang ada di [`modul-penilaian/`](modul-penilaian/), tidak ditulis di kode.
- 🔎 Kutipan dari AI dicocokkan dengan transkrip. Kalau tidak ada di transkrip, kutipannya dibuang.
- 🛡️ Isi deck dan ucapan diperlakukan sebagai data, bukan instruksi.

---

## 🚀 Menjalankan secara lokal

**Butuh:** Node.js 22+ dan satu proyek Supabase.

```bash
npm ci
cp .env.example .env.local   # lalu isi nilainya
npm run dev                  # buka http://localhost:3000
```

<details>
<summary><b>Langkah lengkap (database, login Google, key AI)</b></summary>

<br/>

1. Terapkan semua file di `supabase/migrations/` secara berurutan (SQL Editor atau Supabase CLI).
2. Aktifkan login Google: [panduan manual](dokumen-proyek/08-panduan-manual.md) bagian 3.
3. Isi key Gemini dan Groq: panduan manual bagian 4.
4. Mau mencoba tanpa key AI? Pasang `AI_MOCK=1` di `.env.local`.
5. Pembersihan data sementara berjalan sekali sehari lewat Vercel Cron (`vercel.json`) dan memerlukan `CRON_SECRET`.

</details>

### 🧰 Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run lint` | Cek gaya kode |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run test` | Test (selalu memakai AI tiruan) |
| `npm run build` | Build produksi |
| `npm run coba-ai` | Coba prompt asli dengan data karangan (memakai kuota) |

---

## 🗺️ Struktur proyek

<details>
<summary><b>Lihat struktur folder</b></summary>

<br/>

```
src/                 aplikasi Next.js (halaman, API, lib, components)
tests/               test Vitest
supabase/            migration SQL dan uji kepemilikan
modul-penilaian/     bobot, ambang, jenis acara, tema, role
prompt-ai/           instruksi LLM sesuai urutan sesi
scripts/             cek key AI, uji coba prompt, pembuat deck contoh
dokumen-proyek/      dokumen perencanaan (lihat di bawah)
contract.md          aturan kerja frontend
CLAUDE.md            aturan untuk AI coding
.env.example         daftar environment variable
```

</details>

### 📚 Dokumen proyek

| # | Dokumen | Isi |
|:--:|---|---|
| 01 | [Kebutuhan produk](dokumen-proyek/01-kebutuhan-produk.md) | Apa yang dibangun |
| 02 | [Landasan penilaian](dokumen-proyek/02-landasan-penilaian.md) | Apa yang dinilai, bobot, ambang, sumber |
| 03 | [Arsitektur](dokumen-proyek/03-arsitektur.md) | Teknologi dan alur sistem |
| 04 | [Database](dokumen-proyek/04-database.md) | Tabel dan RLS |
| 05 | [Kontrak API](dokumen-proyek/05-kontrak-api.yaml) | Semua endpoint (OpenAPI) |
| 06 | [Keamanan & privasi](dokumen-proyek/06-keamanan-dan-privasi.md) | Perlindungan data |
| 07 | [Rencana pengerjaan](dokumen-proyek/07-rencana-pengerjaan.md) | Daftar tugas |
| 08 | [Panduan manual](dokumen-proyek/08-panduan-manual.md) | Hal yang dikerjakan pemilik |
| 09 | [Diagram](dokumen-proyek/09-diagram.md) | Use case dan activity |

---

## 🔒 Privasi

> [!WARNING]
> Rekaman suara **dihapus setelah ditranskripsi**. Teks slide dan transkrip dinilai oleh Google Gemini versi gratis, yang dapat memakai data tersebut. **Jangan unggah materi rahasia.** Rincian ada di halaman `/kebijakan-privasi`.

<div align="center">
<br/>
<sub>Dibuat untuk mahasiswa yang mau tampil lebih siap 🎓</sub>
</div>


## Fondasi tampilan frontend

Landing page tetap menggunakan komponen di `src/components/landing/`, token desain di
`src/app/globals.css`, dan CSS Module `landing.module.css`. Font Bricolage Grotesque,
Plus Jakarta Sans, dan Fraunces dimuat dari `public/fonts/` melalui `next/font/local`.

`ParticleWave` memakai Canvas 2D dengan warna, kecepatan, kerapatan, dan amplitudo
terkonfigurasi. Animasi menyesuaikan layar dan DPR, menghormati reduced motion,
serta berhenti merender saat tab tersembunyi atau elemen di luar viewport.
CSS Module tetap dikecualikan dari loader Tailwind di `next.config.ts`.

Logika aplikasi mengikuti `main`: login Google, pengulangan latihan, riwayat per
percobaan, dan pemulihan unggahan/analisis. Komponen frontend dipasangkan tanpa
mengubah kontrak API. Rute lama `/dashboard` dan `/profil` mengarah ke `/latihan`
dan `/akun`; komponen desain lamanya tetap tersedia untuk pengembangan.
