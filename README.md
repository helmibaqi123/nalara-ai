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
| 🎙️ | **Presentasi & tanya jawab lisan** | Tes mikrofon dengan peringatan suara terlalu pelan atau keras, rekam presentasi, lalu jawab pertanyaan (maks. 2 menit per jawaban), termasuk pertanyaan lanjutan. |
| 📊 | **Laporan lengkap** | Skor total & per aspek, dasar bobot, bukti berupa kutipan + menit + nomor slide, saran, dan transkrip. |
| 🗂️ | **Riwayat** | Ulangi latihan dengan saran sebelumnya, ganti nama, cari, hapus latihan atau akun. |
| 🧪 | **Deck contoh** | Bisa langsung mencoba tanpa menyiapkan deck sendiri. |

## ⚖️ Prinsip penilaian

> [!IMPORTANT]
> **Kode menghitung semua angka. AI hanya menangani makna.**

- 🔢 Skor dihitung dari bobot dan ambang di [`modul-penilaian/`](modul-penilaian/). Dasar tiap bobot dijelaskan di [landasan penilaian](dokumen-proyek/02-landasan-penilaian.md).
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

**Database**

1. Terapkan semua file di `supabase/migrations/` secara berurutan (SQL Editor atau Supabase CLI). Bucket audio privat ikut dibuat.
2. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, dan `SUPABASE_SECRET_KEY` (Project Settings → API Keys).

**Login Google**

1. Di Google Cloud buat OAuth client bertipe *Web application*. *Redirect URI*: `https://<project-ref>.supabase.co/auth/v1/callback`. Lalu *Publish app* agar akun di luar daftar uji bisa masuk.
2. Di Supabase → Authentication, aktifkan provider Google (isi Client ID dan Secret) dan matikan provider Email.
3. Di *URL Configuration*, daftarkan `http://localhost:3000/**` dan alamat produksi.

**AI dan pembersihan data**

1. Isi `GEMINI_API_KEY` dan `GROQ_API_KEY`, lalu cek tanpa menampilkannya: `node --env-file=.env.local scripts/cek-kunci-ai.mjs`.
2. Mau mencoba tanpa key AI? Pasang `AI_MOCK=1`.
3. Pembersihan data sementara berjalan sekali sehari lewat Vercel Cron (`vercel.json`) dan memerlukan `CRON_SECRET`.
4. Kuota latihan per akun ada di kolom `profiles.daily_session_quota` (bawaan 3 per 24 jam).

Cek hasil pemasangan: `/api/v1/health` harus menampilkan `"db":"ok"`.

</details>

### 🧰 Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run lint` | Cek gaya kode |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run test` | Test (selalu memakai AI tiruan) |
| `npm run build` | Build produksi |
| `npm run coba-ai` | Coba prompt asli dengan data karangan, termasuk perintah tersembunyi pada deck (memakai kuota) |

## ✅ Standar mutu

Setiap perubahan dianggap selesai bila lint, pemeriksaan tipe, dan test lulus; perilaku baru disertai test; tidak ada `console.log` atau secret; dan dokumen diperbarui bila kontrak antarbagian berubah. Kepemilikan data diuji lewat [`supabase/tests/rls.sql`](supabase/tests/rls.sql).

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
dokumen-proyek/      dokumen perancangan (lihat di bawah)
public/              logo, huruf (berlisensi OFL), deck contoh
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
| 09 | [Diagram](dokumen-proyek/09-diagram.md) | Use case dan activity |

---

## 🔒 Privasi

> [!WARNING]
> Rekaman suara **dihapus setelah ditranskripsi**. Teks slide dan transkrip dinilai oleh Google Gemini versi gratis, yang dapat memakai data tersebut. **Jangan unggah materi rahasia.** Rincian ada di halaman `/kebijakan-privasi`.

<div align="center">
<br/>
<sub>Dibuat untuk mahasiswa yang mau tampil lebih siap 🎓</sub>
</div>
