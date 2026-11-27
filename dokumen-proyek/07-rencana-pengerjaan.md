# Rencana Pengerjaan — Nalara

> Enam langkah. Satu langkah selesai dan dilaporkan dulu sebelum lanjut. Bagian manual: [08-panduan-manual.md](08-panduan-manual.md).

| # | Langkah | Target |
|---|---|---|
| 1 | Perbarui draf | 26 Nov |
| 2 | Fondasi Next.js + deploy | 26 Nov |
| 3 | Database + login | 27 Nov |
| 4 | Deck + presentasi | 27–28 Nov |
| 5 | Tanya jawab + laporan | 28–29 Nov |
| 6 | Rapikan + submit | 29–30 Nov |

## Langkah 1 — Perbarui draf
- [x] Dokumen, konfigurasi penilaian, prompt, `CLAUDE.md` sesuai keputusan 26 Nov
- [x] File yang tidak relevan dihapus

## Langkah 2 — Fondasi Next.js + deploy
- [x] Next.js 16, TypeScript strict, Tailwind, ESLint, Vitest
- [x] `lib/env`, `lib/errors`, `lib/logger`
- [x] Loader `modul-penilaian/` dengan validasi zod + test (bobot berjumlah 1)
- [x] `GET /api/v1/health`, `GET /api/v1/modules`, halaman beranda sederhana
- [x] Deploy Vercel (manual) — https://nalara-ai.vercel.app

Selesai jika lint, typecheck, test, build hijau dan link publik bisa dibuka.

## Langkah 3 — Database + login
- [x] Migration 0001–0005 ([04-database.md](04-database.md)) + tipe TypeScript
- [x] Client Supabase server/browser/admin, `proxy.ts`
- [x] Login Google, halaman persetujuan, `GET /me`, `POST /me/consents`
- [x] Test kepemilikan di level aplikasi dan pemeriksaan aturan akses database
- [ ] Jalankan `supabase/tests/rls.sql` (manual, panduan 3.6)
- [x] Konfigurasi Google dan environment variable (manual, panduan 3.2–3.4), lalu uji login

Selesai jika login di link publik berhasil (AC-1, 2, 20).

## Langkah 4 — Deck + presentasi

### 4a — tanpa AI
- [x] Form sesi, `POST /sessions` + kuota
- [x] Ekstraksi pdf.js, metrik slide (fungsi murni + test)
- [x] Tes mikrofon, perekam, `slide_events`, timer
- [x] Signed upload audio
- [ ] Uji manual di laptop dan HP (panduan 4.4)

### 4b — dengan AI
- [x] Tinjau dan perbarui prompt bersama pemilik
- [x] API key Gemini dan Groq (manual, panduan 4.1–4.3)
- [x] Cek deck oleh LLM (`deck-review`), pilihan ganti deck atau tetap lanjut
- [x] `POST /presentation`: STT Groq, hapus audio, simpan `slide_events`
- [x] Metrik lisan (fungsi murni + test), `presentation-review`, `question-plan`
- [x] `Idempotency-Key` untuk operasi AI
- [ ] Uji dengan suara asli (manual, panduan 4.6)

Selesai jika satu presentasi menghasilkan analisis dan pertanyaan pertama (AC-3 s.d. 13).

## Langkah 5 — Tanya jawab + laporan
- [ ] Pasang komponen tampilan dari frontend (`contract.md`)
- [x] UI tanya jawab (TTS, rekam jawaban, lanjut setelah refresh) — tampilan sementara
- [x] `answer-eval` + cek bukti + pertanyaan lanjutan
- [x] Skor (fungsi murni + test), `advice`
- [x] Halaman laporan (bobot dan dasarnya) dan riwayat — tampilan sementara
- [x] Uji satu sesi utuh dengan suara asli (manual, panduan 5.1) — diuji pemilik 27 Nov
- [x] Putuskan nasib "kata penambal" setelah uji transkripsi (panduan 5.2): dipertahankan, transkripsi presentasi memakai pancingan

Selesai jika satu sesi utuh berjalan (AC-14 s.d. 19).

## Langkah 6 — Rapikan + submit
Dikerjakan berurutan:
- [x] 6.1 Batas jawaban 2 menit (hitungan, peringatan, kirim otomatis, ditegakkan server)
- [x] 6.2 Migration: kolom penghubung percobaan dan nama latihan (disetujui pemilik 27 Nov)
- [x] 6.3 Riwayat per latihan, halaman latihan, nama, ulangi, pencarian (PRD §4a)
- [x] 6.4 Hapus latihan dan hapus akun (halaman Akun)
- [x] 6.5 Cron: hapus `idempotency_keys` > 24 jam, audio yatim, teks deck terbengkalai; tandai `abandoned`
- [x] 6.6 Deck contoh
- [x] 6.7 Header keamanan, halaman tidak ditemukan dan error, privasi dicocokkan, README
- [x] 6.8 Uji tampilan HP (360 px) dan desktop dengan data contoh; uji di HP asli oleh pemilik (panduan 6.1)
- [x] 6.9a Brief untuk tim frontend (`contract.md`)
- [x] 6.9b Pasang desain frontend (branch `integrasi-desain`; masuk `main` setelah diuji pemilik)

Semua halaman memakai desain sederhana; desain akhir oleh tim frontend.

## Definition of Done (tiap langkah)
lint, typecheck, test hijau · test untuk perilaku baru · tidak ada `console.log` atau secret · dokumen diperbarui bila kontrak berubah.

## Pengujian setelah MVP
| Uji | Cara |
|---|---|
| Transkripsi Indonesia dan kata penambal | Rekam beberapa klip, bandingkan dengan transkrip tulisan tangan |
| Konsistensi LLM | Nilai jawaban yang sama 3 kali |
| Waktu tunggu tanya jawab | Target ≤ 6 detik per giliran |
| Kalibrasi ambang | Sesuaikan `rubrik-dan-bobot.json`, naikkan `version` |

Saran: coba transkripsi singkat begitu key Groq tersedia, karena sebagian besar aspek bergantung padanya.

## Checklist sebelum submit
- [ ] Link website aktif, dicoba di HP dan laptop
- [ ] Satu sesi utuh berhasil dengan akun Google yang belum pernah dipakai
- [ ] Repo publik, tanpa secret
- [ ] Proyek Supabase tidak dalam status dijeda
- [ ] Proposal, surat orisinalitas, video demo siap

Kembali ke versi sebelumnya bila deploy rusak: Vercel → Deployments → pilih yang sehat → *Promote to Production*.
Key bocor: cabut di dashboard penyedia, buat baru, perbarui Vercel, redeploy.
