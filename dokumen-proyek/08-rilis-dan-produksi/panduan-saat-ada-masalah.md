# Panduan Saat Ada Masalah — AI Penguji

> Nama di Vibe Coding Kit: `RUNBOOK.md`

> Output Phase 10B–10D.

## 1. Cek kesehatan sistem
1. `curl https://<domain>/api/v1/health` → `status: ok`, `db: ok`.
2. Vercel → Deployments (status terakhir) & Logs (filter `level:error`).
3. Sentry → Issues 24 jam.
4. Supabase → Reports (CPU, koneksi, storage), Auth logs.
5. Biaya: query `select date_trunc('hour',created_at), sum(cost_estimate_idr) from api_usage where created_at > now()-interval '24 hours' group by 1 order by 1;` + dashboard GCP/Groq.

## 2. Deploy
- PR merge ke `main` → CI hijau → Preview build `main` → cek smoke (login, buat sesi demo) → **Promote to Production** (manual, oleh pemilik).
- Migration: `supabase db push` ke **prod** dijalankan manual **sebelum** promote, hanya migration backward-compatible (tambah kolom/tabel dulu; hapus kolom di rilis berikutnya).
- Tag `vX.Y.Z` + update `CHANGELOG.md`.

## 3. Rollback
- **Aplikasi**: Vercel → Deployments → pilih deployment sehat sebelumnya → *Promote to Production* (± 1 menit).
- **Database**: tidak ada rollback otomatis. Tulis migration perbaikan maju (forward fix). Jika data rusak → restore (§4).

## 4. Restore dari backup
- Free plan: backup harian otomatis (cek retensi di dashboard) + `pg_dump` manual mingguan oleh tim ke penyimpanan privat terenkripsi.
- Restore: buat proyek Supabase baru → `psql < dump.sql` → arahkan env Vercel ke proyek baru → redeploy. Estimasi 30–60 menit. **Uji sekali sebelum rilis.**

## 5. Skenario insiden

| Insiden | Tanda | Langkah |
|---|---|---|
| Situs down | Uptime alert, 5xx | Cek status Vercel/Supabase → rollback deployment terakhir → umumkan di halaman status/landing |
| DB penuh / lambat | Supabase alert, latensi tinggi | Cek query lambat (Reports), cek tabel `transcripts`/`api_usage` besar → jalankan cleanup, arsip `api_usage` > 12 bln |
| Error rate melonjak | Sentry spike | Identifikasi route; jika provider AI → cek status provider, aktifkan `LLM_FALLBACK_PROVIDER`; jika deploy baru → rollback |
| Provider LLM/STT down atau kuota habis | `UPSTREAM_FAILED` banyak | Set env fallback provider → redeploy; tampilkan banner "Analisis sedang terganggu"; sesi `failed` bisa di-retry user |
| Tagihan melonjak | Alert budget / circuit breaker aktif | Cek `api_usage` per user → blokir akun abuse (`daily_session_quota=0`) → turunkan `DAILY_COST_CAP_IDR` → rotasi key jika dicurigai bocor |
| **Key bocor** | GitHub secret alert / pemakaian aneh | 1) Revoke key di dashboard vendor **segera** 2) Buat key baru, set di Vercel, redeploy 3) Cek log pemakaian vendor periode bocor 4) Hapus dari history git (`git filter-repo`) + force push dengan izin pemilik 5) Catat post-mortem. Service role Supabase bocor = rotasi JWT secret proyek (semua sesi user logout) |
| Data user salah tampil (user melihat data orang lain) | Laporan user | **SEV-1**: matikan fitur terkait (feature flag / rollback) → audit query & RLS → identifikasi user terdampak → notifikasi sesuai UU PDP (konfirmasi tenggat ke ahli hukum) |
| Magic link tidak terkirim | Laporan user | Cek Auth logs & SMTP (Resend) → batas kirim → gunakan akun demo untuk juri |
| Rekaman gagal di Safari | Laporan user | Cek mime yang didukung; arahkan ke Chrome; catat versi browser |

## 6. Kontak & komunikasi
| Peran | Nama | Kontak |
|---|---|---|
| Pemilik produk / on-call | ____ | ____ |
| Pemegang akses prod (Vercel, Supabase, AI) | ____ | ____ |
| Penasihat hukum UU PDP | ____ | ____ |

Template ke user:
> Halo, saat ini fitur [analisis/tanya jawab] AI Penguji sedang mengalami gangguan sejak [jam] WIB. Data latihanmu aman. Kami sedang memperbaikinya dan akan memberi kabar paling lambat [jam]. Mohon maaf atas ketidaknyamanannya.

## 7. Observability
- Error tracking: Sentry, `beforeSend` menghapus body request, cookie, header auth, dan field `text|transcript|answer_text|notes|custom_rubric|email`.
- Log terstruktur JSON: `{ts, level, request_id, route, status, latency_ms, user_hash, session_id?, provider?, prompt_id?}` — tanpa konten.
- Metrik dasar (dari log & `api_usage`): latensi per route, error rate, jumlah sesi, biaya per jam.
- Alert:
  | Alert | Ambang | Alasan |
  |---|---|---|
  | Downtime `/health` | 2 cek gagal berturut (5 menit) | Hindari alarm palsu satu kali |
  | Error rate 5xx | > 5% dalam 15 menit (min. 20 request) | Skala kecil, volume rendah |
  | `UPSTREAM_FAILED` | ≥ 5 dalam 10 menit | Provider bermasalah |
  | Biaya 24 jam | ≥ 80% `DAILY_COST_CAP_IDR` | Waktu bereaksi sebelum circuit breaker |
  | Latensi giliran p95 | > 15 dtk (1 jam) | Pengalaman tanya jawab buruk |
- Kanal: email tim + bot Telegram.

## 8. Post-mortem (tanpa menyalahkan)
```
# Post-mortem: <judul> — <tanggal>
Dampak: siapa/berapa user, berapa lama
Kronologi (WIB):
Akar masalah:
Apa yang berjalan baik:
Apa yang perlu diperbaiki:
Tindakan (pemilik, tenggat):
```
