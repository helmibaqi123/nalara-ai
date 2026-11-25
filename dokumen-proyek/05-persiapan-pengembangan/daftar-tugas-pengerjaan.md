# Daftar Tugas Pengerjaan — AI Penguji

> Nama di Vibe Coding Kit: `TASKS.md`

> Output Phase 7B. Tiap task = vertical slice kecil (≈ ≤ 300 baris), bisa dites & didemokan sendiri.
> Kerjakan berurutan sesuai dependensi. Satu task per sesi AI (Prompt 8A → 8B → 8C).
> 🔒 = wajib review manusia ekstra (auth, data pribadi, migration, prompt LLM, penghapusan data).

## Ringkasan

| ID | Judul | US | Risiko | Dep. | Minggu |
|---|---|---|---|---|---|
| TUX | Mockup UI/UX di Figma (via FigCraft) disetujui tim | semua | Rendah | – | 0–1 |
| T00 | Fondasi repo + walking skeleton ter-deploy | – | Sedang | – | 1 |
| T01 | 🔒 Migration skema, RLS, seed, tipe DB | semua | Tinggi | T00 | 1 |
| T02 | 🔒 Login magic link + Turnstile + onboarding 18+ & consent | US-01 | Tinggi | T01 | 1 |
| T03 | Modul konten (tema/role/rubrik) + `/modules` + profil | US-02 | Rendah | T01 | 1 |
| T04 | Form latihan + `POST /sessions` + kuota harian | US-02 | Sedang | T02,T03 | 1 |
| T05 | Ekstraksi deck pdf.js di browser | US-03 | Sedang | T04 | 2 |
| T06 | Metrik deck (kode) + `POST /deck` tanpa LLM | US-03 | Rendah | T05 | 2 |
| T07 | 🔒 Lapisan AI: LlmClient, mock, prompt loader, cek bukti, `api_usage` | – | Tinggi | T01 | 2 |
| T08 | 🔒 Review deck LLM (relevansi, alur, istilah) + override | US-03 | Tinggi | T06,T07 | 2 |
| T09 | Tes mic + perekam presentasi (render slide, events, timer) | US-04 | Sedang | T05 | 2 |
| T10 | 🔒 Signed upload audio + SttClient + idempotency | US-04 | Tinggi | T07,T09 | 2 |
| T11 | Analisis lisan (fungsi murni): WPM, penambal, jeda, baca slide, waktu, angka | US-04 | Sedang | T00 | 2 |
| T12 | `POST /presentation`: STT → metrik → bahasa → pertanyaan → hapus audio | US-04,05 | Tinggi | T10,T11,T08 | 3 |
| T13 | UI tanya jawab: TTS, rekam jawaban, status berpikir, lanjut setelah refresh | US-05 | Sedang | T12 | 3 |
| T14 | 🔒 `POST /answer`: STT → metrik → evaluasi LLM → lanjutan; `/qa/end` | US-05 | Tinggi | T12 | 3 |
| T15 | Skor (fungsi murni, bobot role) + `POST/GET /report` + saran LLM | US-06 | Tinggi | T14 | 3 |
| T16 | UI laporan: skor, bukti, transkrip, label perkiraan, perbandingan | US-06 | Rendah | T15 | 3 |
| T17 | Riwayat sesi + statistik & grafik profil | US-07 | Rendah | T15 | 4 |
| T18 | 🔒 Hapus sesi, hapus akun, cron cleanup | US-08 | Tinggi | T15 | 4 |
| T19 | Akun demo + deck contoh + circuit breaker biaya | US-09 | Sedang | T15 | 4 |
| T20 | 🔒 Suite test otorisasi (Prompt 4C) di CI | semua | Tinggi | T18 | 4 |
| T21 | Set evaluasi LLM (30–50 kasus) + runner | – | Sedang | T15 | 3–4 |
| T22 | Kalibrasi STT & ambang dengan 10–20 rekaman nyata | – | Sedang | T12 | 3–4 |
| T23 | Landing, kebijakan privasi, syarat, aksesibilitas | US-01 | Sedang | T16 | 4 |
| T24 | Observability + production readiness (Phase 10) | – | Sedang | T20 | 4 |
| T25 | UAT lintas browser + naskah video demo | – | Rendah | T24 | 4 |

**Jalur kritis demo** (jika waktu sempit, potong T17 grafik → tabel, T19 circuit breaker → kuota saja, T21 → 20 kasus): T00 → T01 → T02 → T04 → T05 → T06 → T07 → T08 → T09 → T10 → T11 → T12 → T13 → T14 → T15 → T16.

---

## Detail

### TUX — Mockup UI/UX
- **Deskripsi**: buat mockup di Figma dengan FigCraft: design tokens (warna, font), komponen, lalu semua layar beserta keadaan kosong/loading/error. Ekspor gambar untuk proposal subbab 3.3. Tempel link Figma di `CLAUDE.md`.
- **AC**: mockup disetujui seluruh tim sebelum T04 (form latihan) dikerjakan; kontras warna lolos WCAG AA.
- **Dep**: tidak ada; bisa paralel dengan T00–T03.

### T00 — Fondasi repo + walking skeleton
- **Deskripsi**: Prompt 6A. Next.js + TS strict + Tailwind, ESLint/Prettier, Vitest, Playwright (1 smoke), Supabase CLI lokal, script standar, husky + lint-staged + gitleaks, GitHub Actions CI, `src/lib/env.ts`, logger, error handler, `GET /api/v1/health` membaca DB (`select 1`), halaman `/` menampilkan status health. Deploy ke Vercel.
- **Area**: root config, `src/lib/{env,logger,errors}.ts`, `src/app/api/v1/health`, `.github/`.
- **AC**: `npm run lint|typecheck|test|build` hijau; URL Vercel menampilkan "DB: ok"; commit berisi `GROQ_API_KEY=gsk_...` palsu ditolak pre-commit.
- **Test**: unit `env.ts` (gagal jika wajib kosong), e2e smoke halaman `/`.
- **Done**: README 5 langkah setup; CI hijau; preview deploy jalan.

### T01 🔒 — Migration, RLS, seed, tipe
- **Deskripsi**: migration 0001–0007 sesuai `02-arsitektur-dan-data/struktur-database.md` §7, `supabase gen types` → `src/lib/supabase/types.ts`, client `server.ts`/`browser.ts`/`admin.ts` (`server-only`), helper `getOwnedSession`.
- **AC**: `npm run db:reset` sukses; user A tidak bisa SELECT baris user B via anon key; `authenticated` tidak bisa INSERT/UPDATE `aspect_scores`.
- **Test**: integration RLS (Supabase lokal): select/insert/update/delete lintas user.
- **Dep**: T00. **Review**: setiap policy dibaca manusia.

### T02 🔒 — Auth + onboarding
- **Deskripsi**: halaman login (email + Turnstile), callback, middleware proteksi `(app)`, halaman `persetujuan` (centang 18+ & pemrosesan data, tautan kebijakan), `POST /me/consents`, `GET /me`.
- **AC**: AC-1.1, AC-1.2, AC-1.3.
- **Test**: integration `/me/consents` (version wajib, const true); e2e login dengan Supabase lokal (Inbucket) → persetujuan → dashboard.

### T03 — Modul konten + profil
- **Deskripsi**: loader `modul-penilaian/` dengan skema zod (validasi saat build & test), `GET /modules`, `PATCH /me` (`.strict()`), halaman profil (form).
- **AC**: modul tidak valid → test gagal; `PATCH /me` dengan field `is_demo` → 400.
- **Test**: unit skema konten (Σ bobot = 1 per role), integration `PATCH /me`.

### T04 — Form latihan + sesi + kuota
- **Deskripsi**: form bertahap (tema → role → PDF → catatan), `POST /sessions` via RPC `create_session_with_quota`, `GET /sessions/{id}`.
- **AC**: AC-3.1, AC-3.3, AC-3.4; consent belum → 403 `CONSENT_REQUIRED`.
- **Test**: integration kuota (4 request paralel dengan kuota 3 → tepat 3 sukses), unit validasi form.

### T05 — Ekstraksi pdf.js
- **Deskripsi**: `features/deck/extract.ts`: hash SHA-256, cek ukuran/halaman, per halaman ambil teks (gabung item per baris dari posisi y), judul (font terbesar), `line_count`, `min_font_size_pt` (dari transform matrix), deteksi tanpa teks. Worker pdf.js di-host sendiri.
- **AC**: AC-3.2, AC-4.5; ekstraksi 3 deck fixture cocok dengan snapshot.
- **Test**: unit dengan 3 PDF fixture (`tests/fixtures/decks/`), termasuk PDF scan.

### T06 — Metrik deck + `POST /deck` (tanpa LLM)
- **Deskripsi**: `lib/analysis/deck-metrics.ts` (word_count, kalimat terpanjang, paragraf panjang, flags dari ambang di modul rubrik), simpan `deck_slides`, status `deck_checked`, tampilkan tabel per slide.
- **AC**: AC-4.1; idempotency key dihormati.
- **Test**: unit metrik (kalimat dengan singkatan "dll.", angka desimal "3,5"), integration endpoint.

### T07 🔒 — Lapisan AI
- **Deskripsi**: `lib/ai/llm-client.ts` (Gemini + fallback opsional), `stt-client.ts` (interface), `prompts.ts` (muat `prompt-ai/*.md` + front-matter), `generateJson` dengan zod + 1 retry, `evidence-check.ts` (fuzzy match ≥ 0,85), pencatatan `api_usage`, mode `AI_MOCK=1` memakai fixture, wrapper delimiter data.
- **AC**: output tidak valid 2x → `{status:'failed'}` tanpa throw ke user; kutipan yang tidak ada di transkrip dibuang.
- **Test**: unit `evidence-check`, `generateJson` dengan mock provider (valid, invalid→retry→valid, invalid 2x).

### T08 🔒 — Review deck LLM
- **Deskripsi**: prompt `deck-review` (relevansi + alur + istilah, satu panggilan), gabung ke `POST /deck`, `deck_reviews`, UI hasil + tombol "Ganti deck"/"Tetap lanjut" (`/deck/override`).
- **AC**: AC-4.2, AC-4.3, AC-4.4.
- **Test**: integration dengan `AI_MOCK`; kasus eval injection deck (T21).

### T09 — Tes mic + perekam presentasi
- **Deskripsi**: `features/recording/`: pilih mime didukung (`MediaRecorder.isTypeSupported`), meter level (AnalyserNode), peringatan suara pelan, render slide (canvas pdf.js), tombol ←/→ & keyboard, `slide_events` dengan `performance.now()` relatif awal rekaman, timer vs target, auto-stop, pesan browser tidak didukung.
- **AC**: AC-6.1, AC-6.2, AC-6.3.
- **Test**: e2e Chromium dengan `--use-fake-device-for-media-stream --use-file-for-fake-audio-capture=tests/fixtures/audio/presentasi-pendek.wav`.

### T10 🔒 — Upload audio + STT + idempotency
- **Deskripsi**: `POST /recordings` (signed upload URL, path dari server), upload dari browser dengan retry, `lib/http/idempotency.ts` (tabel `idempotency_keys`), `GroqSttClient` (verbose_json, word timestamps, `prompt` berisi istilah dari judul slide ≤ 200 token), cek magic bytes.
- **AC**: AC-6.4; path di luar `{user_id}/{session_id}/` tidak mungkin.
- **Test**: unit idempotency (key sama body sama → respons sama; body beda → 422; paralel → satu proses), integration signed URL.

### T11 — Analisis lisan (fungsi murni)
- **Deskripsi**: `lib/analysis/speech-metrics.ts`: WPM (jeda > 2 dtk dikeluarkan), penambal (daftar `modul-penilaian/daftar-kata-penambal.json`, frasa multi-kata), jeda panjang, segmentasi kata ke slide via `slide_events`, `slide-similarity.ts` (token overlap + n-gram, normalisasi), `time-management.ts`, `numbers.ts` (deteksi angka Indonesia: "45%", "empat puluh lima persen", "3,5 juta").
- **AC**: AC-7.1 s.d. AC-7.4; output deterministik.
- **Test**: unit dengan transkrip JSON fixture; property test sederhana (WPM tidak negatif, jumlah kata per slide = total).

### T12 — `POST /presentation`
- **Deskripsi**: orkestrasi: verifikasi status & objek audio → STT → simpan transcript → hapus audio → metrik → simpan `presentation_analyses` → LLM `language-review` → LLM `question-plan` (target 3–6 pertanyaan, simpan turn pertama `asked`) → status `qa_in_progress`. Gagal → `failed` + `failed_stage`.
- **AC**: AC-11.4 (audio presentasi terhapus); respons memuat pertanyaan pertama (AC-8.1).
- **Test**: integration dengan mock STT/LLM; kasus STT gagal → 502 & status failed → retry sukses.

### T13 — UI tanya jawab
- **Deskripsi**: `speechSynthesis` (`id-ID`, fallback teks saja), tombol "Mulai jawab"/"Selesai jawab", `pre_record_delay_ms`, status "Penguji sedang berpikir…", resume via `GET /qa`, progress "Pertanyaan 2 dari 4".
- **AC**: teks pertanyaan selalu tampil; refresh di tengah → kembali ke giliran yang sama.
- **Test**: e2e dengan audio palsu + `AI_MOCK`.

### T14 🔒 — Penilaian jawaban + lanjutan
- **Deskripsi**: `POST /qa/turns/{id}/answer`: STT → `silence_before_ms` (delay + offset kata pertama), penambal & WPM jawaban vs baseline presentasi → LLM `answer-eval` (checklist + bukti + keputusan lanjutan + teks pertanyaan berikutnya) → cek bukti → simpan → buat turn berikut / `scoring`. `/qa/end`.
- **AC**: AC-8.2, AC-8.3, AC-9.1, AC-9.2; double submit → satu evaluasi.
- **Test**: unit logika lanjutan (maks. 1 per pertanyaan), integration alur 4 pertanyaan dengan mock.

### T15 — Skor + laporan
- **Deskripsi**: `lib/analysis/scoring.ts`: konversi metrik → skor 0–100 per aspek dengan kurva dari modul rubrik (rentang ideal, batas toleransi), boolean checklist → persentase, bobot per role, aspek gagal dinilai → bobot didistribusi ulang dan ditandai. LLM `advice` dari angka & bukti. Simpan `aspect_scores`, `reports`, `sessions.total_score`, null-kan `deck_slides.text`, status `completed`.
- **AC**: AC-11.1, AC-11.2.
- **Test**: unit skor (tabel kasus), Σ bobot = 1, deterministik.

### T16 — UI laporan
- **AC**: AC-11.3; aspek perkiraan berlabel; disclaimer; perbandingan dengan sesi sebelumnya; transkrip bisa dibuka; skor dengan teks, bukan warna saja.
- **Test**: e2e laporan dari seed; axe tanpa pelanggaran serius.

### T17 — Riwayat & statistik
- **Deskripsi**: `GET /sessions` (cursor), `GET /me/stats` (view `v_aspect_history`), dashboard + grafik Recharts (fallback tabel).
- **AC**: AC-12.1.

### T18 🔒 — Hapus data + cleanup
- **Deskripsi**: `DELETE /sessions/{id}` (hapus objek storage → baris), `DELETE /me` (konfirmasi "HAPUS", storage → `auth.admin.deleteUser`), `POST /internal/cleanup` + `vercel.json` cron harian.
- **AC**: AC-13.1, AC-13.2; cleanup tanpa `CRON_SECRET` → 401.
- **Test**: integration hapus (tidak ada baris/objek tersisa), cleanup idempoten.

### T19 — Akun demo + circuit breaker
- **Deskripsi**: seed/skrip akun demo (prod via skrip manual), deck contoh di `public/samples/` (deck buatan tim, bukan materi orang lain), banner "Mode demo", `lib/quota.ts` circuit breaker `DAILY_COST_CAP_IDR`.
- **AC**: AC-15.1; biaya 24 jam > cap → endpoint mahal 503 dengan pesan ramah.

### T20 🔒 — Test otorisasi (Prompt 4C)
- **Deskripsi**: untuk setiap endpoint di `02-arsitektur-dan-data/kontrak-api-openapi.yaml`: tanpa login → 401; user A → data user B → 404; user biasa → `/internal/cleanup` → 401; token kedaluwarsa → 401. Generate daftar endpoint dari `02-arsitektur-dan-data/kontrak-api-openapi.yaml` agar endpoint baru otomatis ikut.
- **AC**: semua ditolak dengan status benar; berjalan di CI.

### T21 — Set evaluasi LLM
- **Deskripsi**: `tests/eval/cases/*.json` (30–50 kasus), runner `npm run eval` (memanggil provider asli, tidak di CI per PR; manual/nightly), laporan akurasi per kategori vs baseline di `tests/eval/baseline.json`. Lihat `07-pengujian/rencana-pengujian.md` §7.
- **AC**: akurasi ≥ target di `07-pengujian/rencana-pengujian.md`; konsistensi 3x run ≥ 90%.

### T22 — Kalibrasi
- **Deskripsi**: rekam 10–20 presentasi nyata (dengan izin tertulis), transkrip manual 5 di antaranya untuk WER, skrip `scripts/calibrate.ts` menghitung distribusi WPM/penambal/kemiripan → perbarui ambang di `modul-penilaian/rubrik-dan-bobot-per-role.json` (naikkan `version`).
- **AC**: dokumen hasil kalibrasi di `dokumen-proyek/07-pengujian/hasil-kalibrasi-stt-dan-ambang.md`; ambang tidak lagi angka tebakan.

### T23 — Landing & legal & a11y
- **Deskripsi**: landing (masalah, cara kerja, CTA), `kebijakan-privasi` (vendor, lokasi, retensi, hak user, kontak), `syarat-layanan` (18+, bukan pengganti penilaian resmi), audit axe + navigasi keyboard + kontras.
- **AC**: tanpa pelanggaran axe "serious/critical" di halaman utama.

### T24 — Observability + readiness
- **Deskripsi**: Sentry dengan scrub, request ID, alert error rate & biaya, UptimeRobot ke `/health`, isi `08-rilis-dan-produksi/checklist-sebelum-rilis.md`.

### T25 — UAT + video demo
- **Deskripsi**: jalankan checklist UAT (`07-pengujian/rencana-pengujian.md` §10) di Chrome desktop, Safari macOS, Edge, Chrome Android (laporan saja); naskah video ≤ 5 menit.
