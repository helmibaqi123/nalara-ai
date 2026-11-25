# Aturan Git dan Deploy — AI Penguji

> Nama di Vibe Coding Kit: `WORKFLOW.md`

> Output Phase 6B + 6C. Repo **publik** (syarat lomba).

## Branching
- `main` selalu siap deploy; ter-deploy otomatis ke production setelah CI hijau + persetujuan manual (Vercel "Promote to Production" atau protected environment).
- Feature branch berumur pendek: `feat/T08-deck-review`, `fix/qa-double-submit`. Maks. 2 hari sebelum merge.
- Tidak ada commit langsung ke `main`.

## Commit
Conventional Commits: `feat(deck): gerbang relevansi LLM`, `fix(qa): cegah evaluasi ganda`, `test(analysis): kasus angka desimal`, `docs: perbarui openapi`, `chore(deps): ...`. Pesan commit tanpa secret/data user.

## Pull request
- Ideal ≤ 300 baris perubahan (di luar lockfile & fixture). Lebih dari 500 → pecah.
- Template: `.github/pull_request_template.md`.
- Minimal 1 reviewer manusia; PR bertanda 🔒 (lihat `05-persiapan-pengembangan/daftar-tugas-pengerjaan.md`) butuh reviewer yang tidak menulis kodenya.
- Proteksi `main`: wajib CI hijau (lint, typecheck, test, test:int, build, audit, gitleaks), wajib 1 approval, tidak boleh force push.

## Preview & staging
- Setiap PR → Vercel Preview Deployment memakai env **Preview** = Supabase **dev** + key AI dev + `AI_MOCK=0` (boleh `1` untuk hemat).
- Staging = Preview dari branch `main` sebelum dipromosikan (env sama dengan Preview).
- Production memakai proyek Supabase **prod** dan key prod yang **hanya** diset di scope "Production" Vercel.
- Data production tidak pernah disalin ke dev; seed hanya di dev/lokal. Script `db:reset` menolak berjalan jika `NEXT_PUBLIC_SUPABASE_URL` = URL prod.
- Migration: diuji di Supabase lokal → dev (`supabase db push --linked` ke dev) → prod (manual oleh pemilik, setelah backup).

## Rilis
Tag `v0.x.y` di `main` + `CHANGELOG.md` (dari commit). Rollback: promote deployment Vercel sebelumnya (lihat `08-rilis-dan-produksi/panduan-saat-ada-masalah.md`).
