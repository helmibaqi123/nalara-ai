# Panduan Manual — Hanya Bisa Dilakukan Pemilik Proyek

> Disusun 26 Nov 2026. Nama menu di dashboard penyedia bisa sedikit berbeda.
> **Jangan pernah menempel key, secret, atau password di chat, issue, atau commit.**

## Segera (tidak menunggu coding)

### A. Daftar lomba (batas 30 November)
1. Buat akun di https://sevent.zetech.id (tiap anggota).
2. Gabung server Discord SEVENT X.
3. Lengkapi data, termasuk username Discord, dan unggah berkas tiap anggota: bukti identitas (KTM), bukti post Twibbon, bukti share poster di Instagram Story, bukti follow `sevent.tup`.
4. Ketua: pilih lomba Software Development, buat tim, isi data, bagikan Team Code.
5. Anggota: gabung tim dengan Team Code (tim 3–5 orang, satu institusi).
6. Bayar Rp80.000 per tim, unggah bukti di halaman data tim.
7. Unduh template proposal dan surat orisinalitas: https://drive.google.com/drive/folders/1o53aIbEjoNmFIEcPOp-G_ncghdqOWBpq

### B. Repo GitHub
1. Buka repo → **Settings → General → Danger Zone → Change repository visibility** → pastikan **Public**.
2. **Settings → Advanced Security** (atau *Code security*) → aktifkan **Secret scanning** dan **Push protection**.

## Langkah 1 — Perbarui draf
1. Di terminal folder `PitchLab-AI`: `git status` untuk melihat file berubah dan terhapus (di VS Code: panel **Source Control**).
2. Baca `dokumen-proyek/01-kebutuhan-produk.md` dan `02-landasan-penilaian.md`.
3. Beri tahu bila ada yang tidak sesuai. File terhapus masih bisa dipulihkan: `git restore <path>`.

## Langkah 2 — Deploy ke Vercel

### 2.1 Gabungkan branch ke `main`
Kode fondasi ada di branch `setup/fondasi-nextjs`. Vercel menerbitkan `main`, jadi gabungkan dulu (atau minta asisten menggabungkannya).
1. Buka halaman repo di GitHub → muncul tombol **Compare & pull request** (atau tab **Pull requests → New pull request**, `base: main`, `compare: setup/fondasi-nextjs`).
2. **Create pull request** → **Merge pull request** → **Confirm merge**.
3. Di komputer: `git switch main` lalu `git pull`.

### 2.2 Import ke Vercel (repo boleh masih private)
1. Buka https://vercel.com → **Sign up / Log in** dengan GitHub (paket Hobby).
2. **Add New… → Project** → cari `PitchLab-AI` → **Import**. Bila repo tidak muncul: **Adjust GitHub App Permissions** dan beri akses ke repo itu.
3. Biarkan **Framework Preset: Next.js**, Root Directory `./`, dan perintah build bawaan.
4. Environment Variables: belum perlu di langkah ini.
5. Klik **Deploy**, tunggu sampai selesai.
6. **Settings → Functions → Function Region**: pilih **Singapore (sin1)** agar dekat dengan database, lalu **Redeploy**.
7. Salin alamat produksi `https://….vercel.app` dan kirim ke asisten.

### 2.3 Cek
- `<alamat>/` menampilkan "AI Penguji" dan 6 jenis acara (cek juga di HP).
- `<alamat>/api/v1/health` menampilkan `"status":"ok"`.

Bila build gagal: **Deployments → klik yang gagal → Build Logs**, salin pesan errornya (periksa tidak ada secret di dalamnya).

## Langkah 3 — Supabase dan login Google

### 3.1 Proyek Supabase (sudah dibuat 26 Nov)
Nama `seventx`, region Singapura, URL `https://rfwukpywfyirbdmmafnt.supabase.co`.
Dashboard: https://supabase.com/dashboard/project/rfwukpywfyirbdmmafnt (organisasi ini terhubung lewat Vercel; bila diminta login, masuk lewat akun Vercel).

### 3.2 OAuth client di Google Cloud
Buka https://console.cloud.google.com → pilih/buat project (mis. "AI Penguji") → menu **Google Auth Platform**. Bila muncul **Get started**, isi nama, email, pilih **External**, lalu selesaikan.

**Branding**
| Kolom | Isi |
|---|---|
| App name | `AI Penguji` |
| User support email | email Anda (pilih dari daftar) |
| App logo | **kosongkan** (logo memicu proses verifikasi) |
| Application home page | `https://pitchlab-ai-two.vercel.app` |
| Application privacy policy link | `https://pitchlab-ai-two.vercel.app/kebijakan-privasi` |
| Application terms of service link | kosongkan |
| Authorized domains | `pitchlab-ai-two.vercel.app` dan `rfwukpywfyirbdmmafnt.supabase.co` (tanpa `https://`) |
| Developer contact information | email Anda |

Klik **Save**. Jangan klik pengajuan verifikasi (*Verify branding*); tidak wajib.

**Audience:** User type **External** → **Publish app** → **Confirm** (status *In production*).

**Data Access:** **Add or remove scopes** → centang `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` saja → **Update** → **Save**.

**Clients → Create client**
| Kolom | Isi |
|---|---|
| Application type | Web application |
| Name | `AI Penguji web` |
| Authorized JavaScript origins | `http://localhost:3000` dan `https://pitchlab-ai-two.vercel.app` (tanpa `/` di akhir) |
| Authorized redirect URIs | `https://rfwukpywfyirbdmmafnt.supabase.co/auth/v1/callback` |

**Create** → salin **Client ID** dan **Client Secret** saat itu juga (secret mungkin tidak bisa dilihat lagi).

Layar persetujuan Google akan menampilkan domain `…supabase.co`, bukan nama aplikasi, karena merek tidak diverifikasi. Itu wajar.

### 3.3 Aktifkan di Supabase
1. [Dashboard](https://supabase.com/dashboard/project/rfwukpywfyirbdmmafnt) → **Authentication → Sign In / Providers → Google** → aktifkan, isi **Client IDs** dan **Client Secret (for OAuth)** → **Save**. Biarkan opsi lain.
2. Di halaman Sign In / Providers, matikan provider **Email**. **Biarkan "Allow new users to sign up" tetap aktif**, kalau mati pengguna Google baru tidak bisa masuk.
3. **Authentication → URL Configuration**: *Site URL* = `https://pitchlab-ai-two.vercel.app`; *Redirect URLs* → **Add URL**: `http://localhost:3000/**` dan `https://pitchlab-ai-two.vercel.app/**` → **Save**.

### 3.4 Environment variable
1. Dashboard → **Project Settings → API Keys**. Salin **Publishable key** (`sb_publishable_…`) dan **Secret key** (`sb_secret_…`). Bila belum ada, buat dulu di halaman itu.
2. Di VS Code, folder **PitchLab-AI**: salin `.env.example`, ubah nama salinannya menjadi `.env.local`, lalu isi (tanpa tanda kutip):
   - `NEXT_PUBLIC_SUPABASE_URL=https://rfwukpywfyirbdmmafnt.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=` publishable key
   - `SUPABASE_SECRET_KEY=` secret key
3. Vercel → project → **Settings → Environment Variables** (Environments: **Production** dan **Preview**). Simpan dalam dua kali tambah, karena jenisnya berbeda:
   - **Type: Config** untuk semua yang berawalan `NEXT_PUBLIC_` (memang terlihat di browser);
   - **Type: Secret** untuk `SUPABASE_SECRET_KEY`.
   Vercel menolak `NEXT_PUBLIC_` bertipe Secret. Secret yang sudah tersimpan tidak bisa diubah ke Config: hapus lalu buat ulang.
4. Opsional: `NEXT_PUBLIC_CONTACT_EMAIL` (Config) = email kontak yang boleh tampil di halaman kebijakan privasi.
5. Variabel baru berlaku pada deploy berikutnya (push kode, atau **Redeploy**).

### 3.5 Uji login
1. `<alamat>/api/v1/health` harus menampilkan `"db":"ok"` (tanda URL dan secret key benar).
2. Buka `<alamat>/latihan` → harus dialihkan ke halaman masuk → **Masuk dengan Google**.
3. Setujui persetujuan → muncul "Halo, <nama>" dan sisa 3 dari 3 sesi. Klik **Keluar**.
4. Ulangi dengan akun Google kedua, dan sekali lagi di localhost (`npm run dev`).

### 3.6 Uji kepemilikan data
1. Buka Supabase Dashboard → **SQL Editor** → **New query**.
2. Salin seluruh isi `supabase/tests/rls.sql`, klik **Run**. Bila muncul peringatan operasi berbahaya, konfirmasi.
3. Hasil yang benar adalah **ERROR** berawalan `HASIL UJI (dibatalkan):` (error itu membatalkan semua data uji).
4. Lulus bila tidak ada kata `salah`, profil=2, sesi ke-4=QUOTA_EXCEEDED, A membaca sesi B=0, sesinya=3, skor=1, profil=1.

## Langkah 4 — API key AI
### 4.1 Gemini
1. https://aistudio.google.com → **Get API key → Create API key**.
2. Jangan aktifkan billing (kita memakai tier gratis).
3. Catat batas `gemini-3.5-flash-lite` di https://aistudio.google.com/rate-limit.

### 4.2 Groq
1. https://console.groq.com → **API Keys → Create API Key** (hanya tampil sekali).
2. **Settings → Data Controls** → aktifkan **Zero Data Retention**.
3. Catat batas `whisper-large-v3` di https://console.groq.com/settings/limits.

Tinjau ulang bila batas Groq di bawah sekitar 20.000 detik audio per hari, atau Gemini di bawah sekitar 250 permintaan per hari.

### 4.3 Pasang
1. Isi `GEMINI_API_KEY` dan `GROQ_API_KEY` di `.env.local`.
2. Isi juga di Vercel → **Environment Variables** → **Redeploy**.

### 4.4 Uji rekaman
Di laptop (Chrome) dan HP (Chrome/Safari): izinkan mikrofon, tes level suara, presentasi pendek memakai deck tanpa materi rahasia. Catat perangkat, browser, dan apa yang terjadi bila gagal.

## Langkah 5 — Uji kewajaran
1. Jalankan 2–3 sesi utuh dengan jenis acara berbeda.
2. Untuk tiap sesi, catat: pertanyaan masuk akal? skor sesuai penampilan? kutipan bukti benar? transkrip akurat?
3. Sertakan satu sesi dengan jawaban sengaja buruk, lalu bandingkan skornya.

## Langkah 6 — Submit

### 6.1 Cron
1. Buat string acak ≥ 32 karakter: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. Isi sebagai `CRON_SECRET` di `.env.local` dan Vercel.

### 6.2 Review bagian sensitif
Baca daftar di `06-keamanan-dan-privasi.md` §6 bersama asisten, terutama kebijakan RLS dan halaman privasi.

### 6.3 Proposal
1. Pakai template panitia **tanpa mengubah struktur**, maksimal 25 halaman (di luar cover, daftar pustaka, lampiran).
2. Diagram Use Case dan Activity: `09-diagram.md`. Wireframe/mockup: tangkapan layar aplikasi.
3. Data masalah dan landasan penilaian: `02-landasan-penilaian.md` (cek sumber sebelum mengutip).

### 6.4 Video
Maksimal 5 menit, unggah ke YouTube, judul: `Nama Tim | SoftDev - SEVENT X National Competition`. Rekam alur utuh; jangan tampilkan key, email, atau dashboard.

### 6.5 Surat dan submit
1. Isi surat pernyataan orisinalitas dari template.
2. Submit di sevent.zetech.id: URL website, link repo GitHub, proposal, surat, link video.
3. **Submit sedini mungkin** (waktu submit menjadi penentu bila skor sama).
4. Setelah submit, pastikan website tetap aktif sampai final (10 Desember). Buka minimal sekali tiap beberapa hari agar Supabase tidak dijeda.
