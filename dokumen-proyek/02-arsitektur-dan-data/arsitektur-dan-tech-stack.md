# Arsitektur dan Tech Stack — AI Penguji

> Nama di Vibe Coding Kit: `ARCHITECTURE.md`

> Output Phase 2 (Prompt 2A + 2B) + Add-on C (AI/LLM). Baca bersama `01-perencanaan-produk/kebutuhan-produk-prd.md`.
> Prinsip: **kode menghitung, LLM memahami makna**. Semua angka (WPM, penambal, jeda, kemiripan, skor akhir) dari kode; LLM hanya untuk relevansi, alur, istilah, pertanyaan, penilaian rubrik boolean, dan menulis saran.

## 1. Stack per lapisan

| Lapisan | Pilihan | Alternatif | Alasan & trade-off |
|---|---|---|---|
| Frontend + API | **Next.js 15 (App Router) + TypeScript + Tailwind** | Vite SPA + Express | Satu repo, satu deploy, route handler sebagai API. Trade-off: batas durasi & ukuran body fungsi serverless. |
| Hosting | **Vercel** | Railway / Render | Gratis, preview per PR, link aktif. [RISIKO] Batas durasi fungsi dan ukuran body (cek ulang plan saat mulai) → audio tidak lewat body request. |
| Database | **Supabase Postgres** | Neon + Prisma | Satu layanan untuk DB, auth, storage; RLS bawaan. [RISIKO] lock-in ringan pada Auth & Storage. |
| Akses DB | **supabase-js + tipe `supabase gen types` + migration SQL (Supabase CLI)** | Drizzle | Tanpa lapisan ORM tambahan, RLS tetap berlaku untuk query dari user. Trade-off: query kompleks ditulis sebagai view/RPC SQL. |
| Auth | **Supabase Auth (magic link email)** | Auth.js | Siap pakai, cookie httpOnly via `@supabase/ssr`. |
| File | **Supabase Storage**, bucket privat `audio` | Vercel Blob | Signed upload URL langsung dari browser; policy per user. |
| Baca deck | **pdf.js (`pdfjs-dist`) di browser** | Parse PDF di server | PDF tidak perlu diunggah (privasi), dapat teks + posisi + ukuran huruf. Trade-off: metrik dihitung dari data kiriman client (diterima: user hanya bisa "menipu" dirinya sendiri). |
| Rekam | **MediaRecorder + Web Audio API** | RecordRTC | Bawaan browser. Format: `audio/webm;codecs=opus` (Chrome/Firefox), `audio/mp4` (Safari). |
| STT | **Groq Whisper `whisper-large-v3`** (`response_format=verbose_json`, `timestamp_granularities=["word","segment"]`), cadangan **OpenAI Whisper** | Deepgram, Google STT | Mendukung bahasa Indonesia + cap waktu per kata, cepat. [RISIKO] cek ulang batas ukuran file & kuota. |
| LLM | **Gemini (model Flash terbaru)** dengan `responseSchema` JSON, cadangan **Claude / GPT** | — | Keluaran JSON terstruktur, murah. Abstraksi `LlmClient` agar provider bisa ditukar lewat env. [RISIKO] cek ulang kuota gratis & kebijakan data. |
| TTS | **Web Speech API `speechSynthesis` (lang `id-ID`)** | TTS berbayar | Gratis; kualitas suara beda per OS. Teks pertanyaan selalu ditampilkan juga (aksesibilitas). |
| Validasi | **zod** | valibot | Satu skema untuk request API, env, dan keluaran LLM. |
| Grafik | **Recharts** | Chart.js | Grafik statistik profil. |
| Error tracking | **Sentry (free)** | Highlight | Dengan scrubbing PII. |
| Test | **Vitest**, **Playwright**, **@axe-core/playwright** | Jest | Cepat, e2e dengan mic palsu Chromium. |
| Queue/cron | **Tidak ada di MVP**; pembersihan audio yatim via **Supabase pg_cron** | Inngest | Proses sinkron per request sudah cukup di skala MVP. |

## 2. Diagram arsitektur

```mermaid
flowchart LR
  subgraph Browser[Browser - Next.js client]
    F[Form latihan]
    P[pdf.js: ekstrak teks, ukuran huruf, render slide]
    R[MediaRecorder + Web Audio: rekam, level, slide_events]
    T[speechSynthesis: bacakan pertanyaan]
    UI[Laporan & statistik]
  end

  subgraph Server[Next.js Route Handlers /api/v1 - Vercel]
    BB[Penyusun brief: tema + role + rubrik + acara]
    DA[Analisis deck - kode]
    SA[Analisis suara - kode]
    QO[Orkestrator tanya jawab]
    SC[Penggabung skor - kode]
    AI[lib/ai: LlmClient + SttClient + validasi zod]
  end

  subgraph Ext[Layanan eksternal]
    SB[(Supabase: Auth, Postgres+RLS, Storage)]
    STT[Whisper API]
    LLM[LLM API]
  end

  F --> BB
  P -- JSON per slide --> DA
  DA --> AI
  R -- signed upload --> SB
  R -- path audio + slide_events --> SA
  SA --> AI
  QO --> AI
  AI --> STT
  AI --> LLM
  BB & DA & SA & QO & SC --> SB
  SC --> UI
  QO --> T
```

### Alur request per tahap

```mermaid
sequenceDiagram
  participant B as Browser
  participant API as /api/v1
  participant DB as Supabase
  participant S as STT
  participant L as LLM
  B->>API: POST /sessions (form)
  API->>DB: insert session (draft), cek kuota
  B->>B: pdf.js ekstrak deck
  B->>API: POST /sessions/{id}/deck (teks & metrik per slide)
  API->>API: metrik deck (kode)
  API->>L: gerbang relevansi + alur + istilah (JSON)
  API->>DB: simpan, status deck_checked
  B->>API: POST /recordings/upload-url
  B->>DB: upload audio presentasi (signed URL)
  B->>API: POST /sessions/{id}/presentation (path + slide_events)
  API->>S: transkrip + cap waktu kata
  API->>API: metrik lisan (kode)
  API->>L: siapkan pertanyaan (JSON)
  API->>DB: simpan, hapus audio, status qa_in_progress
  loop tiap giliran
    B->>DB: upload audio jawaban
    B->>API: POST /sessions/{id}/qa/turns
    API->>S: transkrip
    API->>L: nilai jawaban + putuskan lanjutan
    API->>DB: simpan giliran, hapus audio
  end
  B->>API: POST /sessions/{id}/report
  API->>API: gabung skor (kode, bobot role)
  API->>L: tulis saran dari angka
  API->>DB: simpan laporan, status completed, hapus deck_text
```

## 3. Struktur folder

```
PitchLab-AI/
├── src/
│   ├── app/
│   │   ├── (public)/            # landing, login, kebijakan-privasi, syarat-layanan
│   │   ├── (app)/               # halaman butuh login
│   │   │   ├── dashboard/
│   │   │   ├── persetujuan/     # 18+ dan consent (onboarding)
│   │   │   ├── latihan/baru/    # form latihan + pemeriksaan deck
│   │   │   ├── sesi/[id]/       # presentasi/, tanya-jawab/, laporan/
│   │   │   └── profil/          # profil + statistik + hapus akun
│   │   └── api/v1/              # route handlers (lihat 02-arsitektur-dan-data/kontrak-api-openapi.yaml)
│   ├── features/                # komponen + hook per fitur (deck, recording, qa, report, stats)
│   ├── lib/
│   │   ├── analysis/            # FUNGSI MURNI: deck-metrics, speech-metrics, slide-similarity, numbers, scoring
│   │   ├── ai/                  # llm-client, stt-client, brief-builder, schemas (zod), evidence-check
│   │   ├── supabase/            # client server/browser, tipe hasil gen types
│   │   ├── env.ts               # validasi env saat startup (zod)
│   │   ├── errors.ts            # AppError + format error API
│   │   ├── logger.ts            # logger terstruktur tanpa PII
│   │   └── quota.ts             # kuota sesi & rate limit berbasis Postgres
│   └── middleware.ts            # refresh sesi Supabase, proteksi route
├── modul-penilaian/             # data penilaian (diubah tanpa mengubah kode)
│   ├── tema-bidang-ilmu/        # satu JSON per tema: istilah kunci, standar bukti
│   ├── role-penguji/            # satu JSON per role: persona, fokus pertanyaan
│   ├── rubrik-dan-bobot-per-role.json
│   ├── jenis-acara.json
│   └── daftar-kata-penambal.json
├── prompt-ai/                   # prompt LLM terversi, urut sesuai alur sesi (0–5)
├── dokumen-proyek/         # dokumen 00–10 + lampiran diagram
├── supabase/                    # config.toml, migrations/, seed.sql
├── tests/
│   ├── unit/                    # analysis/*, scoring, evidence-check
│   ├── integration/             # API + Supabase lokal, RLS, otorisasi (Prompt 4C)
│   ├── e2e/                     # Playwright, mic palsu
│   ├── eval/                    # set evaluasi LLM (30–50 kasus) + runner
│   └── fixtures/                # deck PDF contoh, audio WAV contoh, transkrip JSON
├── CLAUDE.md
└── README.md
```

## 4. Pola

- **Modular monolith** dalam satu app Next.js. Logika bisnis di `src/lib/**` (bisa dites tanpa HTTP); route handler tipis: validasi → otorisasi → panggil lib → format respons.
- **Route handler sebagai API** (bukan Server Actions) karena alur rekam/unggah dipanggil dari komponen client dan kontraknya didokumentasikan di OpenAPI.
- **State management**: state lokal React + `useReducer` untuk mesin langkah sesi di client; data server via fetch + SWR. Tidak memakai Redux/Zustand.
- **Analisis = fungsi murni**: input JSON (transkrip kata, slide, events) → output metrik. Deterministik, mudah di-unit-test, dipakai ulang oleh skrip kalibrasi.
- **Modul konten sebagai data**: tema, role, rubrik, bobot, ambang di `modul-penilaian/*.json` dengan `version`. Sesi menyimpan `content_version` agar laporan lama tetap bisa dijelaskan.

## 5. Desain fitur AI (Add-on C)

1. **Provider & abstraksi**: `LlmClient.generateJson<T>(promptId, input, zodSchema, opts)` dan `SttClient.transcribe(audioUrl, {language:'id', prompt})`. Provider dipilih lewat `LLM_PROVIDER` / `STT_PROVIDER`. Jika provider utama error 5xx/timeout 2x → provider cadangan (jika key tersedia).
2. **Prompt terversi** di `prompt-ai/*.md` (nama file = urutan & kegunaan; kode memuat prompt berdasarkan `id` di front-matter, bukan nama file; front-matter: `id`, `version`, `purpose`, `input`, `output_schema`). Prompt id + versi disimpan di setiap baris hasil LLM (`llm_meta`).
3. **Output terstruktur**: setiap tugas punya skema zod. Jika tidak valid → 1x retry dengan pesan error validasi → jika tetap gagal, bagian itu `status=failed`, sisa laporan tetap jalan (degradasi bertahap).
4. **Bukti wajib**: setiap kutipan bukti dicocokkan kode dengan transkrip (normalisasi huruf kecil & tanda baca, toleransi fuzzy ≥ 0,85). Kutipan yang tidak ditemukan dibuang.
5. **Konsistensi**: temperature 0–0,2; rubrik boolean; skor dihitung kode.
6. **Evaluasi**: `tests/eval/` berisi 30–50 kasus (deck relevan/tidak, jawaban baik/dangkal/menebak/out-of-topic, deck berisi injection). Dijalankan `npm run eval` setiap prompt/model berubah; hasil dibandingkan baseline.
7. **Anggaran token**: maks. input 12k token per panggilan (deck dipotong per slide jika lebih), maks. output 1,5k. Kuota sesi per user per hari. Pencatatan token & biaya per panggilan di `api_usage`.
8. **Keamanan**: isi deck, catatan, rubrik khusus, dan transkrip dibungkus delimiter `<data>` dan dinyatakan sebagai data di system prompt; LLM tidak punya tool/akses tulis; tidak mengirim email/nama user ke provider.
9. **Streaming**: tidak di MVP. Timeout per panggilan LLM 30 dtk, STT 60 dtk; retry 1x dengan backoff.
10. **Logging**: simpan prompt id/versi, token, latensi, status; **tidak** menyimpan prompt/respons utuh di log produksi.
11. **Disclaimer**: laporan menyatakan bahwa penilaian bersifat latihan, AI bisa keliru, dan bukan pengganti penilaian dosen/juri.
12. **RAG**: tidak dipakai. Konteks = brief modul + teks deck sesi itu.

## 6. Dependency utama (pin versi saat Phase 6, cek terbaru)

`next`, `react`, `typescript`, `tailwindcss`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `pdfjs-dist`, `swr`, `recharts`, `@google/genai` (atau SDK provider terpilih), `groq-sdk`, `openai` (cadangan STT/LLM), `@sentry/nextjs`, dev: `vitest`, `@playwright/test`, `@axe-core/playwright`, `eslint`, `prettier`, `husky`, `lint-staged`, `supabase` (CLI).
Tidak termasuk (ditolak kecuali disetujui): ORM, state library global, UI kit berat, LangChain.

## 7. ADR singkat

- **ADR-1 PDF tidak diunggah ke server.** Ekstraksi & render di browser. + privasi, + tanpa biaya storage; − metrik bergantung client; − refresh halaman = pilih ulang file (dicek dengan hash SHA-256).
- **ADR-2 Audio upload langsung ke Storage via signed URL.** Menghindari batas body fungsi serverless. Server mengambil audio via signed download URL dan mengirimnya ke STT, lalu menghapusnya.
- **ADR-3 Skor 100% dihitung kode.** LLM hanya memberi boolean + bukti. Skor reproducible dan bisa dijelaskan ke juri.
- **ADR-4 Modul tema/role/rubrik sebagai JSON terversi di repo.** Menambah tema = menambah file. Tidak ada admin panel di MVP.
- **ADR-5 Tanya jawab bergiliran (request/response), bukan real-time.** Lebih sederhana dan andal; latensi ditutup dengan status "penguji sedang berpikir" dan pre-generation pertanyaan.

## 8. Estimasi biaya

Perkiraan token per sesi: ±50k input + ±10k output LLM; audio ±25 menit (presentasi + jawaban).

| Komponen | Skala awal (1.000 sesi/bln) | 10x (10.000 sesi/bln) |
|---|---|---|
| Vercel | Hobby (gratis) — [RISIKO] cek ketentuan penggunaan non-komersial/lomba | Pro |
| Supabase | Free | Pro |
| STT | ±25.000 menit audio → cek harga per jam provider | ×10 |
| LLM | ±50 jt token input + 10 jt output → cek harga model | ×10 |
| Sentry | Free | Free/Team |

> Harga dan kuota gratis **wajib dicek ulang** saat mulai dan dicatat di `04-akun-dan-biaya/akun-api-key-dan-batas-biaya.md`. Target ≤ Rp1.500/sesi.

## 9. Sengaja ditunda

| Hal | Kapan dipertimbangkan |
|---|---|
| Queue/background job (Inngest, QStash) | Jika durasi analisis mendekati batas fungsi atau > 20 menit audio |
| Streaming LLM/TTS, suara real-time | Setelah MVP, jika waktu tunggu giliran p95 > 12 dtk |
| Cache hasil LLM | Jika deck yang sama sering diulang (fitur latihan ulang) |
| Admin panel modul | Jika tema > 10 atau diedit non-developer |
| Parse PPTX | Jika > 30% user gagal ekspor PDF |
| Kamera/gestur | Di luar scope (non-goal) |

## 10. Stress test (Prompt 2B) — ringkasan

1. **Over-engineered?** Fallback provider ganda: cukup siapkan abstraksi, aktifkan cadangan hanya jika key ada.
2. **Single point of failure**: provider LLM/STT dan kuota gratisnya → akun demo dengan kuota cukup, alert biaya, provider cadangan.
3. **Rusak pertama di 10x**: batas rate STT/LLM free tier dan durasi fungsi → kuota per user, antrian di 100x.
4. **Sulit diganti**: Supabase Auth + RLS. Diterima untuk MVP.
5. **Potong 30% kompleksitas**: tunda grafik per aspek (tampilkan tabel), tunda provider cadangan, tunda cakupan angka.
