# Akun, API Key, dan Batas Biaya — AI Penguji

> Nama di Vibe Coding Kit: `ACCOUNTS.md`

> Output Phase 5A + 5C. **Jangan pernah menulis nilai key asli di file ini, di chat AI, atau di commit.**
> Harga & kuota berubah-ubah: kolom biaya diisi saat mendaftar, dengan tanggal pengecekan.

## 1. Layanan eksternal

| Layanan | Fungsi | Wajib? | Env var | Cara mendapatkan | Jenis key | Env | Biaya (isi saat daftar) | Risiko jika bocor |
|---|---|---|---|---|---|---|---|---|
| GitHub | Repo **publik**, CI, Dependabot | Wajib | – | Buat repo, aktifkan *secret scanning* + *push protection* | – | – | Gratis | – |
| Vercel | Hosting, preview per PR, cron | Wajib | `CRON_SECRET` (secret) | Import repo GitHub di dashboard Vercel | secret | prev/prod | Hobby gratis — **cek ketentuan non-komersial** | Cron bisa dipanggil orang luar |
| Supabase (proyek **dev/staging**) | DB, Auth, Storage | Wajib | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | supabase.com → New project (region Singapore) → Settings → API | URL & anon: publishable; service role: **secret** | dev, preview | Free | **Service role = akses penuh DB tanpa RLS** |
| Supabase (proyek **prod**) | sama | Wajib | sama | proyek terpisah | sama | prod | Free → Pro jika perlu backup PITR | sama |
| Groq | STT Whisper | Wajib | `GROQ_API_KEY` | console.groq.com → API Keys | secret | dev/prod (key terpisah) | cek kuota gratis per menit/hari audio | Kuota habis / tagihan |
| OpenAI | STT/LLM cadangan | Opsional | `OPENAI_API_KEY` | platform.openai.com → API keys (project key) | secret | prod | prepaid credit; set limit | Tagihan |
| Google AI Studio (Gemini) | LLM utama | Wajib | `GEMINI_API_KEY` | aistudio.google.com → Get API key | secret | dev/prod (project terpisah) | cek free tier & kebijakan data free tier | Tagihan, kuota habis |
| Anthropic | LLM cadangan | Opsional | `ANTHROPIC_API_KEY` | console.anthropic.com | secret | prod | prepaid credit | Tagihan |
| Cloudflare Turnstile | CAPTCHA login | Wajib | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | dash.cloudflare.com → Turnstile | site: publishable; secret | dev/prod | Gratis | Bypass CAPTCHA |
| Sentry | Error tracking | Wajib | `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN` (CI saja) | sentry.io → project Next.js | DSN: publishable; auth token: secret | prod | Free | Upload source map palsu |
| Email (SMTP Supabase bawaan / Resend) | Magic link | Wajib | `RESEND_API_KEY` (diatur di dashboard Supabase SMTP, bukan di app) | resend.com | secret | prod | Free tier | Spam atas nama domain |
| Domain | URL rapi | Opsional | – | registrar `.id`/`.my.id` | – | prod | ±Rp15–150 rb/th | – |
| UptimeRobot / Better Stack | Uptime monitor | Wajib | – | daftar, pantau `/api/v1/health` | – | prod | Free | – |

## 2. Urutan mendaftar

1. GitHub (repo publik, secret scanning ON) **[LEAD TIME: tidak]**
2. Supabase dev → Supabase prod (region Singapore)
3. Vercel (import repo, hubungkan env)
4. Gemini (AI Studio) + Groq
5. Turnstile, Sentry, UptimeRobot
6. SMTP kustom (Resend) — **[LEAD TIME]** verifikasi domain DNS bisa 1–48 jam; SMTP bawaan Supabase punya batas kirim email per jam yang sangat kecil → **wajib sebelum demo juri**
7. Domain (opsional) — **[LEAD TIME]** `.id` butuh verifikasi dokumen; `.my.id` relatif cepat
8. Provider cadangan (OpenAI/Anthropic) jika ada kredit

## 3. Least privilege

- Supabase: service role **hanya** di server (`src/lib/supabase/admin.ts`, `import 'server-only'`). Client memakai anon key + RLS.
- Gemini/OpenAI/Anthropic: buat key per environment & per project; OpenAI pakai *project key* dengan batas model.
- Sentry auth token: scope `project:releases` saja, hanya di GitHub Actions secret.
- Vercel: env production hanya bisa dibaca anggota yang perlu; preview memakai key dev.
- GitHub Actions: `permissions: contents: read` default.

## 4. Pemisahan environment

| Env | Supabase | Key AI | Data |
|---|---|---|---|
| local | `supabase start` (Docker) | key dev (kuota kecil) atau mock (`AI_MOCK=1`) | seed |
| preview (per PR) | proyek dev | key dev | seed/dev |
| production | proyek prod | key prod | user nyata |

Data production **tidak pernah** disalin ke dev/preview.

## 5. Batas biaya (Phase 5C)

| Titik | Biaya wajar / bulan (1.000 sesi) | Skenario lonjakan | Pengaman |
|---|---|---|---|
| LLM | ±50 jt token in, 10 jt out → hitung dari harga model | Loop retry client; bot membuat akun; deck 40 slide penuh teks | max input 12k & output 1,5k token/panggilan; retry 1x; idempotency; kuota sesi/hari; circuit breaker `DAILY_COST_CAP_IDR`; budget alert di AI Studio/GCP billing |
| STT | ±25.000 menit audio | Rekaman 23 menit berulang; upload ulang | batas durasi; 3 percobaan presentasi/sesi; idempotency |
| Supabase Storage | kecil (audio dihapus) | Audio yatim menumpuk | cron cleanup harian; batas 25 MB/objek |
| Supabase DB | < 500 MB | transkrip besar | batasi panjang; hapus `deck_slides.text` |
| Vercel functions | free tier | timeout panjang berulang | `maxDuration` per route; timeout panggilan eksternal |
| Email | free tier | spam magic link | Turnstile + rate limit Supabase |

### Setting yang harus diaktifkan

- [ ] Google Cloud Billing (project Gemini): budget + alert 50/90/100% ke email tim
- [ ] Groq: cek limit di dashboard, catat batas RPM/RPD di sini
- [ ] OpenAI/Anthropic (jika dipakai): prepaid tanpa auto-recharge, usage limit bulanan
- [ ] Supabase: spend cap ON (default di Free/Pro)
- [ ] Vercel: Spend Management (jika Pro)
- [ ] Env `DAILY_COST_CAP_IDR` diisi (mis. 50000) dan alert Sentry/Email saat 80% tercapai
- [ ] Akun demo juri dengan kuota 30 sesi/hari; uji 1 hari sebelum penjurian

## 6. Tarif untuk estimasi biaya di `api_usage`

Isi di env (agar bisa diubah tanpa deploy kode besar):
`COST_LLM_IN_PER_1M_IDR`, `COST_LLM_OUT_PER_1M_IDR`, `COST_STT_PER_HOUR_IDR` — tanggal pengecekan: ________
