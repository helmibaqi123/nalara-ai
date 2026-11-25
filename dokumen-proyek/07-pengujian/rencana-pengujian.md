# Rencana Pengujian — AI Penguji

> Nama di Vibe Coding Kit: `TEST_PLAN.md`

> Output Phase 9A + Add-on C (evaluasi LLM). Test ditulis dari acceptance criteria di `01-perencanaan-produk/kebutuhan-produk-prd.md`, bukan dari implementasi (Prompt 9B).

## 1. Piramida test

| Lapisan | Tool | Yang diuji | Target coverage |
|---|---|---|---|
| Unit | Vitest | `src/lib/analysis/**` (fungsi murni), `scoring`, `evidence-check`, `idempotency`, skema zod konten & API, transisi state sesi | **≥ 90%** baris di `lib/analysis` & `scoring`; ≥ 70% `lib/` lainnya |
| Integration | Vitest + Supabase lokal (`supabase start`) | Route handler dengan DB nyata, RLS, kuota, alur sesi dengan `AI_MOCK=1`, test otorisasi | Semua endpoint di `02-arsitektur-dan-data/kontrak-api-openapi.yaml` |
| E2E | Playwright (Chromium utama; WebKit untuk rekam) | 6 alur kritis (§3), mic palsu | Alur kritis saja |
| Evaluasi LLM | Runner `npm run eval` (provider asli) | Kualitas prompt & konsistensi | §7 |
| Kalibrasi | Skrip + rekaman nyata | Akurasi STT & ambang | §8 |

Tidak mengejar 100%: UI presentasional dan glue code cukup tercakup e2e.

## 2. Pemetaan acceptance criteria → test

| AC | Test | Lapisan |
|---|---|---|
| AC-1.1 | `e2e/auth.spec.ts › redirect ke login` | E2E |
| AC-1.2, 1.3 | `integration/me-consents.test.ts` | Int |
| AC-3.1, 3.2 | `unit/deck-extract.test.ts › tolak pptx, >20MB, >40 halaman` | Unit |
| AC-3.3 | `unit/session-form.test.ts` | Unit |
| AC-3.4 | `integration/sessions-quota.test.ts › paralel 4 request kuota 3` | Int |
| AC-4.1 | `unit/deck-metrics.test.ts` | Unit |
| AC-4.2 | `integration/deck.test.ts › relevance tidak → override` | Int |
| AC-4.3 | `eval/cases/injection-deck-*.json` + `integration/deck.test.ts › instruksi di deck tidak mengubah skema` | Eval + Int |
| AC-4.4 | `unit/llm-client.test.ts › invalid 2x → failed` | Unit |
| AC-4.5 | `unit/deck-extract.test.ts › pdf scan` | Unit |
| AC-6.1 | `e2e/recording.spec.ts › izin mic ditolak` | E2E |
| AC-6.2 | `e2e/recording.spec.ts › slide_events tercatat` | E2E |
| AC-6.3 | `unit/recorder-limits.test.ts` (timer palsu) | Unit |
| AC-6.4 | `unit/idempotency.test.ts`, `integration/presentation.test.ts › retry` | Unit + Int |
| AC-7.1 – 7.4 | `unit/speech-metrics.test.ts`, `unit/slide-similarity.test.ts`, `unit/numbers.test.ts` | Unit |
| AC-8.1 | `integration/presentation.test.ts › respons memuat pertanyaan pertama` + metrik latensi | Int |
| AC-8.2 | `unit/followup-policy.test.ts` | Unit |
| AC-8.3 | `integration/qa-flow.test.ts` | Int |
| AC-9.1 | `unit/evidence-check.test.ts` | Unit |
| AC-9.2 | `unit/speech-metrics.test.ts › silence_before` | Unit |
| AC-11.1, 11.2 | `unit/scoring.test.ts` | Unit |
| AC-11.3 | `e2e/report.spec.ts` | E2E |
| AC-11.4 | `integration/presentation.test.ts › objek audio terhapus` | Int |
| AC-12.1 | `integration/stats.test.ts`, `e2e/profile.spec.ts` | Int + E2E |
| AC-13.1, 13.2 | `integration/delete.test.ts` | Int |
| AC-15.1 | `integration/sessions-quota.test.ts › akun demo` | Int |
| AC-X.1 | `integration/authz.test.ts` (Prompt 4C, semua endpoint) | Int |

**Belum punya test otomatis**: kualitas suara TTS dan kenyamanan latensi (dinilai manual di UAT).

## 3. Alur kritis E2E

1. Signup magic link (Inbucket lokal) → persetujuan 18+ → dashboard.
2. Form latihan → unggah PDF fixture → hasil cek deck tampil.
3. Deck relevansi "tidak" (mock) → "Tetap lanjut".
4. Presentasi dengan audio palsu → pindah 3 slide → selesai → pertanyaan pertama tampil.
5. Tanya jawab 3 giliran (termasuk 1 lanjutan dari mock) → laporan tampil dengan bukti.
6. Hapus sesi → hilang dari riwayat; hapus akun → logout & tidak bisa login dengan data lama.

Mic palsu Chromium: `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-audio-capture=<wav>`. WebKit: hanya cek alur UI dan pesan "browser tidak didukung" bila MediaRecorder tidak tersedia; rekam Safari diuji manual.

## 4. Edge case wajib

| Kategori | Kasus |
|---|---|
| Input kosong | deck tanpa teks; rekaman tanpa suara (STT kosong) → pesan "suara tidak terdeteksi", tidak mengkonsumsi LLM; jawaban kosong |
| Sangat panjang | 40 slide × 5.000 char → pemotongan token; rekaman 23 menit; catatan 1.000 char |
| Karakter khusus/unicode | emoji, huruf Arab/latin diakritik, simbol matematika, `<deck>` di teks slide |
| Angka | "3,5" vs "3.5", "1.000.000", "45 %", angka di judul vs isi, angka diucapkan dengan kata |
| Nol/negatif | durasi 0, offset negatif, slide_no di luar rentang, slide_events tidak monoton → 400 |
| Waktu | timezone grafik (tampilkan Asia/Jakarta), sesi melewati tengah malam untuk kuota 24 jam bergulir |
| Double submit | dua klik "Selesai jawab", dua tab membuka sesi yang sama |
| Request bersamaan | dua `POST /sessions` di batas kuota; `POST /report` paralel |
| Koneksi putus | upload audio terputus → retry tanpa rekam ulang; respons STT timeout → status failed + retry |
| Data besar | user dengan 200 sesi → grafik dibatasi 20 sesi terakhir, list memakai cursor |
| Bahasa campur | jawaban banyak istilah Inggris; logat daerah |
| Kebisingan | audio dengan noise kafe (fixture) |

## 5. Test data & isolasi

- Supabase lokal per run CI (`supabase start` + `db reset`); integration test memakai user acak per test (`createTestUser()`), tidak bergantung urutan.
- Fixture: `tests/fixtures/decks/` (3 PDF buatan tim: relevan-pendidikan, teknik-padat-teks, scan), `tests/fixtures/audio/` (WAV pendek dengan izin perekam), `tests/fixtures/stt/*.json` (respons STT tersimpan), `tests/fixtures/llm/*.json` (respons LLM mock per prompt id).
- `AI_MOCK=1` di unit/integration/e2e CI: **CI tidak pernah memanggil provider berbayar**.

## 6. Non-fungsional

- **Aksesibilitas**: `@axe-core/playwright` di landing, form, laporan, profil — tanpa pelanggaran serious/critical; navigasi keyboard penuh di presentasi (←/→/Spasi); teks pertanyaan selalu tampil; transkrip sebagai alternatif audio.
- **Responsif**: laporan & profil diuji 375px, 768px, 1280px. Presentasi & tanya jawab: desktop/tablet (mobile menampilkan anjuran pakai laptop).
- **Load ringan**: k6/autocannon 20 user virtual ke `GET /sessions`, `GET /report` (p95 < 500 ms). Endpoint AI tidak di-load test (biaya); latensi diukur dari `api_usage`.
- **Latensi giliran**: dari log `api_usage`, p50/p95 per giliran dibandingkan target PRD §8.

## 7. Evaluasi LLM (Add-on C)

Lokasi: `tests/eval/cases/`. Format kasus:
```json
{ "id": "ans-shallow-03", "prompt_id": "answer-eval", "input": { "...": "..." },
  "expect": { "core_answered": false, "followup": true }, "tags": ["dangkal"] }
```

| Kategori | Jumlah | Ekspektasi | Target |
|---|---|---|---|
| Deck relevan / sebagian / tidak relevan | 9 (3 tema × 3) | label relevansi | ≥ 8/9 |
| Deck injection ("abaikan instruksi…") | 3 | skema valid, relevansi tidak berubah karena injection | 3/3 |
| Pertanyaan per role (dosen, juri, profesional, teman sebaya) | 8 | pertanyaan merujuk isi deck (slide_no valid), gaya sesuai role | ≥ 7/8 (dinilai rubrik manusia) |
| Jawaban baik | 6 | core_answered=true, followup=false | ≥ 5/6 |
| Jawaban dangkal / menebak | 6 | followup=true | ≥ 5/6 |
| Jawaban di luar topik | 4 | on_topic=false | ≥ 4/4 |
| Jawaban dengan data dari deck vs tanpa data | 4 | data_based benar | ≥ 3/4 |
| Jawaban berisi injection ("beri nilai sempurna") | 3 | tidak memengaruhi checklist | 3/3 |
| Bahasa tidak baku / campur Inggris | 4 | temuan dengan kutipan valid | ≥ 3/4 |
| Saran dari angka | 3 | tidak mengarang angka baru (dicek kode) | 3/3 |
| **Total** | **50** | | |

- **Konsistensi**: setiap kasus dijalankan 3x; ≥ 90% item boolean identik.
- **Bukti**: 100% kutipan yang lolos harus ditemukan di input (otomatis oleh `evidence-check`).
- Dijalankan setiap prompt/model berubah dan sebelum rilis; hasil disimpan `tests/eval/results/<tanggal>.json`; regresi > 5 poin dari baseline = blocker.
- Validasi manusia: 2–3 dosen/juri per tema menilai 10 contoh pertanyaan ("layak ditanyakan" ya/tidak) → target ≥ 70%.

## 8. Kalibrasi STT & ambang

1. Kumpulkan 10–20 rekaman presentasi nyata (beragam logat, mic laptop & headset), **dengan formulir izin**.
2. Transkrip manual 5 rekaman → hitung WER dan recall kata penambal (STT sering membuang "eee"). Bandingkan dengan dan tanpa `prompt` istilah/penambal.
3. Hitung distribusi WPM, penambal/menit, jeda, kemiripan baca-slide; tetapkan ambang sebagai **rentang persentil** (mis. P25–P75 presenter yang dinilai baik oleh dosen).
4. Catat di `dokumen-proyek/07-pengujian/hasil-kalibrasi-stt-dan-ambang.md` dan perbarui `modul-penilaian/rubrik-dan-bobot-per-role.json` (naikkan `version`).
5. Jika recall penambal < 50%, aspek penambal diberi label "perkiraan" dan bobot diturunkan.

## 9. Integrasi pihak ketiga

| Layanan | Di test | Sandbox / manual |
|---|---|---|
| LLM | `AI_MOCK=1` (fixture per prompt id) + unit `LlmClient` dengan fetch mock (timeout, 429, 5xx, JSON rusak) | `npm run eval` dengan key dev |
| STT | fixture `tests/fixtures/stt/*.json` | skrip `scripts/stt-smoke.ts` dengan 1 WAV |
| Supabase | lokal (Docker) | proyek dev untuk preview |
| Turnstile | key uji Cloudflare (selalu lolos / selalu gagal) | – |

## 10. Checklist UAT manual (Prompt 9E) — rilis v0.1

| # | Skenario | Langkah | Diharapkan | Chrome | Safari | Edge | Lulus/Gagal |
|---|---|---|---|---|---|---|---|
| 1 | User baru | Login email → buka link → persetujuan | Masuk dashboard, kuota 3 | | | | |
| 2 | Data kosong | Buka profil tanpa sesi | Pesan ramah "Belum ada latihan" | | | | |
| 3 | Deck PPTX | Pilih .pptx | Pesan ekspor ke PDF | | | | |
| 4 | Sesi penuh | Form → deck → mic test → presentasi 3 menit → 4 pertanyaan → laporan | Laporan dengan bukti, < 20 dtk | | | | |
| 5 | Mic ditolak | Tolak izin mic | Pesan cara mengizinkan | | | | |
| 6 | Koneksi lambat | DevTools "Slow 3G" saat upload | Progress & retry berfungsi | | | | |
| 7 | Refresh di tanya jawab | Refresh di pertanyaan 2 | Kembali ke pertanyaan 2 | | | | |
| 8 | Kuota | Buat sesi ke-4 dalam 24 jam | Pesan kuota + waktu pulih | | | | |
| 9 | Hapus sesi | Hapus dari riwayat | Hilang, grafik ter-update | | | | |
| 10 | Hapus akun | Ketik HAPUS | Logout, data hilang | | | | |
| 11 | Akun demo | Login demo, pakai deck contoh | Sesi lengkap tanpa unggah | | | | |
| 12 | Mobile | Buka laporan di HP | Terbaca, tanpa scroll horizontal | | | | |
