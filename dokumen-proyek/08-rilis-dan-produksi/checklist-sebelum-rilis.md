# Checklist Sebelum Rilis — v0.1 (demo lomba)

> Nama di Vibe Coding Kit: `RELEASE_CHECKLIST.md`

> Output Phase 10A. Status: ☐ belum · ☑ siap · – tidak relevan. Isi kolom bukti (file/command/screenshot). Item "belum" berisiko tinggi = **tidak rilis**.

| # | Area | Item | Status | Bukti |
|---|---|---|---|---|
| 1 | Konfigurasi | Env production lengkap & tervalidasi (`env.ts` lulus saat build) | ☐ | |
| 2 | | Key production terpisah dari dev (Supabase, Gemini, Groq) | ☐ | |
| 3 | | Domain HTTPS + redirect www/non-www | ☐ | |
| 4 | | Security headers aktif (cek securityheaders.com) | ☐ | |
| 5 | | `NEXT_PUBLIC_APP_URL` & Redirect URL Supabase Auth = domain prod | ☐ | |
| 6 | Keamanan | Semua item tinggi di `03-keamanan-dan-privasi/keamanan-dan-privasi-data.md` tertutup | ☐ | |
| 7 | | Test otorisasi (T20) hijau di CI | ☐ | |
| 8 | | RLS aktif di semua tabel (`select relname from pg_class where relrowsecurity=false` di schema public = kosong) | ☐ | |
| 9 | | Bucket `audio` privat, tanpa policy publik | ☐ | |
| 10 | | Turnstile aktif di login; SMTP kustom aktif | ☐ | |
| 11 | | Tidak ada debug endpoint, seed, atau akun uji di prod (kecuali akun demo resmi) | ☐ | |
| 12 | | GitHub secret scanning + push protection ON; gitleaks history bersih | ☐ | |
| 13 | Database | Migration diuji di dev dengan data seed | ☐ | |
| 14 | | Backup aktif (Free: harian; catat cara download manual `pg_dump`) | ☐ | |
| 15 | | **Restore pernah dicoba** ke proyek dev | ☐ | |
| 16 | | Index untuk query utama ada (`02-arsitektur-dan-data/struktur-database.md` §1) | ☐ | |
| 17 | Performa | `maxDuration` diset di route AI; timeout di semua panggilan eksternal | ☐ | |
| 18 | | Worker pdf.js di-host sendiri & ter-cache | ☐ | |
| 19 | | Latensi giliran p95 ≤ 12 dtk (10 sesi uji) | ☐ | |
| 20 | AI | `npm run eval` ≥ target, hasil tersimpan | ☐ | |
| 21 | | Kalibrasi ambang selesai (`07-pengujian/hasil-kalibrasi-stt-dan-ambang.md`) | ☐ | |
| 22 | | Provider cadangan diuji (matikan key utama di dev) | ☐ | |
| 23 | Observability | Sentry aktif + scrub PII (uji error buatan) | ☐ | |
| 24 | | Uptime monitor `/api/v1/health` + alert email/Telegram diterima | ☐ | |
| 25 | | Alert biaya (budget GCP + `DAILY_COST_CAP_IDR` 80%) diuji | ☐ | |
| 26 | Biaya | Budget cap aktif di semua dashboard (`04-akun-dan-biaya/akun-api-key-dan-batas-biaya.md` §5) | ☐ | |
| 27 | Legal | Kebijakan privasi (vendor, lokasi, retensi, hak user, kontak) | ☐ | |
| 28 | | Syarat layanan (18+, bukan pengganti penilaian resmi) | ☐ | |
| 29 | | Hapus akun & hapus sesi berfungsi di prod | ☐ | |
| 30 | Operasional | Rollback dicoba (promote deployment sebelumnya) | ☐ | |
| 31 | | Halaman 404/500 ramah | ☐ | |
| 32 | | Kontak support di footer | ☐ | |
| 33 | Lomba | Akun demo juri + deck contoh, kuota 30, diuji H-1 | ☐ | |
| 34 | | Repo publik: README, lisensi, tanpa secret | ☐ | |
| 35 | | Video demo ≤ 5 menit | ☐ | |
| 36 | | Use Case & Activity Diagram, wireframe masuk proposal | ☐ | |

Setiap item "belum" → task baru di `05-persiapan-pengembangan/daftar-tugas-pengerjaan.md`.
