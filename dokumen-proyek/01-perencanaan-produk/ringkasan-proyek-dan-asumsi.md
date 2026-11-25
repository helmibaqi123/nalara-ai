# Ringkasan Proyek dan Asumsi — AI Penguji

> Nama di Vibe Coding Kit: `PROJECT_BRIEF.md`

> Output Prompt 12A (Vibe Coding Prompt Kit). Sumber: *Recap dan Arsitektur Sistem AI Penguji* (25 Nov 2026).
> Semua nilai bertanda **(ASUMSI)** belum dikonfirmasi tim. Ganti nilainya di sini dulu, baru jalankan ulang phase yang terdampak.

## 1. Ringkasan proyek

AI Penguji adalah simulator penguji berbasis AI untuk mahasiswa S1/D4 (18+). Mahasiswa mengunggah deck (PDF), mempresentasikannya dengan suara, lalu menjawab pertanyaan lisan dari AI yang berperan sebagai dosen, juri lomba, profesional, atau teman sebaya sesuai tema bidang ilmu yang dipilih. Sistem memberi laporan skor per aspek beserta bukti (kutipan ucapan, menit, nomor slide) dan saran perbaikan, lalu menyimpan perkembangan skor di profil.

Proyek ini juga karya lomba (sub-tema SDG 4 Quality Education, pendukung SDG 8). Bobot penilaian terbesar di babak penyisihan adalah **Fungsionalitas & Implementasi Kode (30%)**: fitur inti harus benar-benar jalan di link aktif.

## 2. Variabel prompt

| Variabel | Nilai |
|---|---|
| IDE | Simulator sidang/presentasi dengan AI penguji: analisis deck + analisis suara + tanya jawab lisan sesuai tema dan role |
| USER | Mahasiswa S1/D4 Indonesia usia 18+ yang akan sidang, seminar, atau lomba |
| MASALAH | Tanya jawab adalah porsi terbesar penilaian presentasi; 52–86% mahasiswa cemas presentasi (terutama menjawab spontan); latihan dengan penguji sulit dan mahal (Rp100 rb/jam s.d. Rp1–2 jt) |
| PLATFORM | Web (desktop-first, Chrome & Safari; mobile hanya untuk melihat laporan) |
| STACK | Next.js (App Router) + TypeScript + Tailwind |
| HOSTING | Vercel |
| DATABASE / AUTH / STORAGE | Supabase (Postgres + RLS, Auth, Storage) |
| ORM | Tidak memakai ORM: `supabase-js` + tipe hasil `supabase gen types` + migration SQL via Supabase CLI **(ASUMSI)** |
| STT | Whisper via API (Groq `whisper-large-v3`, cadangan OpenAI) dengan cap waktu per kata |
| LLM | Satu provider utama dengan keluaran JSON terstruktur (Gemini **(ASUMSI)**), cadangan Claude atau GPT lewat lapisan abstraksi |
| TTS | Web Speech API (`speechSynthesis`) bawaan browser |
| BUDGET | ≤ Rp300.000/bulan, utamakan free tier **(ASUMSI)** |
| SKALA | ≤ 200 user dan ≤ 1.000 sesi di bulan pertama (juri, tim, beta tester) **(ASUMSI)** |
| TIM | 3 orang mahasiswa **(ASUMSI)** |
| DEADLINE | MVP demo-ready 4 minggu dari mulai coding **(ASUMSI — cek rulebook)** |
| JENIS APLIKASI | Web app dengan fitur AI, menyimpan suara dan data pribadi |
| PEMBAYARAN | Tidak ada |
| MULTI-TENANT | Tidak |
| REAL-TIME | Tidak (tanya jawab bergiliran, bukan streaming dua arah) |
| BAHASA UI | Bahasa Indonesia |
| REPO | GitHub **publik** (syarat lomba) → aturan secrets wajib ketat |

## 3. Add-on yang berlaku

| Add-on | Berlaku? | Alasan |
|---|---|---|
| A Pembayaran | Tidak | Gratis untuk user |
| B Mobile | Tidak | Web saja |
| **C AI / LLM** | **Ya** | LLM untuk gerbang relevansi, pertanyaan, penilaian rubrik, saran; STT untuk transkrip |
| D Multi-tenant | Tidak | Satu sistem, user individual |
| E Real-time | Tidak | Giliran tanya jawab memakai request biasa |
| **F Data sensitif** | **Ya (ringan)** | Rekaman suara, materi penelitian yang belum terbit, data pribadi → UU PDP (UU 27/2022) |

## 4. Kebutuhan yang belum ada di dokumen recap

Dokumen recap sudah kuat di konsep, aspek penilaian, arsitektur, dan risiko. Agar siap di-*vibe code* sesuai kit, yang masih perlu ditambahkan (dan sudah dibuatkan di folder `dokumen-proyek/`):

1. **Non-goals dan acceptance criteria** per fitur → `01-perencanaan-produk/kebutuhan-produk-prd.md`
1a. **Desain UI/UX** → dibuat langsung di Figma lewat FigCraft (task TUX), tidak disimpan sebagai dokumen
2. **Skema database, RLS, dan state machine sesi** → `02-arsitektur-dan-data/struktur-database.md`
3. **Kontrak API** antara browser dan server → `02-arsitektur-dan-data/kontrak-api-openapi.yaml`
4. **Threat model** (STRIDE, prompt injection dari deck, upload file, IDOR) → `03-keamanan-dan-privasi/keamanan-dan-privasi-data.md`
5. **Inventaris akun, API key, batas biaya** → `04-akun-dan-biaya/akun-api-key-dan-batas-biaya.md`, `.env.example`
6. **Aturan kerja repo publik dan CI** → `05-persiapan-pengembangan/aturan-git-dan-deploy.md`
7. **File konteks AI dan task kecil** → `CLAUDE.md`, `05-persiapan-pengembangan/daftar-tugas-pengerjaan.md`
8. **Rencana uji**, termasuk set evaluasi LLM dan kalibrasi ambang dengan rekaman nyata → `07-pengujian/rencana-pengujian.md`
9. **Rilis, monitoring, runbook** → `08-rilis-dan-produksi/checklist-sebelum-rilis.md`, `08-rilis-dan-produksi/panduan-saat-ada-masalah.md`
10. **Prompt LLM terversi dan modul tema/role/rubrik** → `prompt-ai/`, `modul-penilaian/`
11. **Diagram wajib proposal** (Use Case, Activity) → `01-perencanaan-produk/diagram-use-case-dan-activity.md`; wireframe/mockup dari Figma

## 5. Asumsi

1. PPTX tidak dibaca langsung; user diminta ekspor ke PDF (sesuai rekomendasi recap).
2. File PDF **tidak diunggah ke server**: dibaca dan dirender di browser dengan pdf.js; yang dikirim hanya hasil ekstraksi teks dan metrik per slide. Ini mengurangi risiko privasi dan beban storage.
3. Audio diunggah langsung dari browser ke Supabase Storage (signed upload URL), bukan lewat body request ke Vercel, karena batas ukuran body fungsi Vercel kecil.
4. Audio dihapus setelah ditranskripsi; transkrip dan kutipan bukti disimpan sampai user menghapus sesinya.
5. Satu sesi = 1 deck, 1 presentasi (maks. 20 menit), 3–6 pertanyaan utama + maks. 1 lanjutan per pertanyaan.
6. Kuota default: 3 sesi per user per hari, 1 akun demo juri dengan kuota lebih besar.
7. MVP fokus 4 tema awal (Pendidikan, Sosial, Ekonomi, Teknik) + "Lainnya" generik; Kesehatan menyusul setelah divalidasi dosen.

## 6. Pertanyaan terbuka

1. Deadline pengumpulan proposal/link dan tanggal final? (memengaruhi pemotongan scope di `05-persiapan-pengembangan/daftar-tugas-pengerjaan.md`)
2. Provider LLM final: siapa yang punya akun/kredit? Cek ulang kuota gratis dan dukungan bahasa Indonesia saat mulai.
3. Siapa 2–3 dosen/juri per tema yang bisa memvalidasi contoh pertanyaan?
4. Lokasi server provider STT/LLM (untuk pernyataan UU PDP di kebijakan privasi).
5. Apakah repo publik boleh berisi isi modul rubrik lengkap, atau sebagian dirahasiakan?
6. Apakah perlu login Google, atau cukup magic link email?

## 7. Audit konsistensi (Prompt 12C) — 25 Nov 2026

| Cek | Hasil |
|---|---|
| Setiap user story punya entitas, endpoint, task, test | ✓ US-01–US-09 (lihat `02-arsitektur-dan-data/struktur-database.md` §9, akhir `02-arsitektur-dan-data/kontrak-api-openapi.yaml`, `05-persiapan-pengembangan/daftar-tugas-pengerjaan.md`, `07-pengujian/rencana-pengujian.md` §2) |
| Nama entitas/field konsisten struktur database ↔ kontrak API ↔ prompt-ai | ✓ setelah perbaikan `deck_reviews.flow_feedback` → `{items:[{id,pass,slide_no,note}]}` |
| Env var di `.env.example` ↔ `04-akun-dan-biaya/akun-api-key-dan-batas-biaya.md` | ✓ kecuali `RESEND_API_KEY` yang sengaja diset di dashboard SMTP Supabase, bukan di app |
| Ancaman prioritas tinggi punya task mitigasi | ✓ IDOR → T01/T20, injection → T07/T08/T21, biaya → T04/T19, secret → T00, hapus data → T18 |
| Tidak ada task untuk non-goals | ✓ |
| Add-on C & F tercermin di dokumen 02, 04, dan 07 | ✓ |
| `02-arsitektur-dan-data/kontrak-api-openapi.yaml` valid OpenAPI 3.1 | ✓ (openapi-spec-validator) |
| Σ bobot rubrik per role = 1, aspek perkiraan ≤ 5% | ✓ (`modul-penilaian/rubrik-dan-bobot-per-role.json`) |
| Dokumen yang baru dibuat saat task berjalan | `dokumen-proyek/07-pengujian/hasil-kalibrasi-stt-dan-ambang.md` (T22), `dokumen-proyek/06-pengembangan/catatan-serah-terima-sesi-ai.md` (Prompt 8F), `CHANGELOG.md` (rilis) |
