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
Riwayat git semua branch sudah dipindai 27 Nov: tidak ada key asli maupun `.env` selain `.env.example`. Saat repo publik, semua branch ikut terlihat (termasuk `frontend` dan `uiux` beserta gambar desainnya), juga email penulis di setiap commit.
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
1. Buka https://aistudio.google.com dan masuk dengan akun Google (usia 18+). Setujui ketentuan bila diminta.
2. Klik **Get API key** (menu samping atau kanan atas) → **Create API key**.
3. Pilih project Google Cloud yang ada (mis. "AI Penguji") atau buat baru → buat → **Copy**.
4. **Jangan klik "Set up billing"**: kita memakai tier gratis.
5. Buka https://aistudio.google.com/rate-limit, pilih project itu, catat RPM, TPM, RPD untuk `gemini-3.5-flash-lite`.

### 4.2 Groq
1. Buka https://console.groq.com → daftar/masuk (bisa dengan Google).
2. Menu **API Keys** → **Create API Key** → nama mis. `ai-penguji`. Bila ada pilihan kedaluwarsa, jangan pilih yang habis sebelum 15 Desember.
3. **Copy** sekarang; key hanya tampil sekali.
4. **Settings → Data Controls** → aktifkan **Zero Data Retention**.
5. Buka https://console.groq.com/settings/limits, catat batas `whisper-large-v3` (permintaan dan detik audio per jam/hari).

Tinjau ulang bila batas Groq di bawah sekitar 20.000 detik audio per hari, atau Gemini di bawah sekitar 250 permintaan per hari.

### 4.3 Pasang dan cek
1. Di `.env.local` isi `GEMINI_API_KEY=` dan `GROQ_API_KEY=` (tanpa tanda kutip, tanpa baris ganda), simpan.
2. Buka terminal di folder **PitchLab-AI**, lalu cek tanpa menampilkan key: `node --env-file=.env.local scripts/cek-kunci-ai.mjs` → harus muncul dua `OK` (artinya key diterima dan model tersedia; belum menguji kuota).
3. Vercel → **Settings → Environment Variables** → Type **Secret**, Environments **Production, Preview** → tambahkan kedua variabel → **Save**. Tidak perlu redeploy sekarang; berlaku saat kode 4b di-push.
4. Jangan menempel key di chat, tangkapan layar, atau file lain.

| Pesan saat cek | Tindakan |
|---|---|
| `... belum diisi di .env.local` | Periksa nama variabel, simpan file |
| `key ditolak (HTTP 400/401/403)` | Salin ulang; bila tetap, buat key baru |
| `gagal (HTTP 429)` | Tunggu beberapa menit |
| `tidak bisa menghubungi layanan` | Periksa internet/VPN |
| `.env.local: not found` | Terminal salah folder |

### 4.4 Uji form, deck, dan rekaman (bisa dilakukan sebelum 4.1)
Siapkan deck PDF 3–5 slide tanpa materi rahasia.
1. Laptop: `npm run dev` lalu `http://localhost:3000/latihan`. HP: harus memakai alamat Vercel (HTTPS), setelah kode di-push.
2. Pilih jenis acara, role, tema, durasi (mis. 2 menit), dan PDF → **Periksa deck**.
3. Cek: jumlah kata dan ukuran huruf per slide masuk akal; slide padat atau berhuruf kecil diberi peringatan.
4. **Lanjut tes mikrofon** → izinkan → bicara sampai "Suara terdeteksi".
5. **Mulai presentasi** → pindah slide (tombol atau panah) → **Selesai presentasi**.
6. Harus muncul "Rekaman tersimpan". Di Supabase → **Storage → audio** ada file baru.
7. Coba juga: file bukan PDF, tolak izin mikrofon, dan biarkan waktu lewat (berhenti paksa di target + 3 menit).

Catat perangkat, browser, dan pesan yang muncul bila gagal. Rekaman lama dari sebelum 4b masih ada di **Storage → audio**; hapus manual.

### 4.5 Menambah kuota akun uji
Kuota bawaan 3 sesi per 24 jam cepat habis saat menguji. Di Supabase → **SQL Editor**, ganti email lalu **Run**:
```sql
update public.profiles set daily_session_quota = 30
where id = (select id from auth.users where email = 'EMAIL_ANDA');
```
Jangan simpan email asli ke dalam file di repo.

### 4.6 Uji analisis AI (4b)
Restart `npm run dev` dulu. Siapkan deck PDF tanpa data pribadi (hapus nama dan NIM di slide judul).
1. Buat sesi dengan durasi 2 menit → **Periksa deck**. Harus muncul "Kesesuaian deck" dan "Susunan deck". Periksa apakah masuk akal.
2. Presentasikan minimal 1 menit dengan suara asli. Sengaja: sebut satu angka yang beda dari slide, lewati satu poin, dan ucapkan beberapa "eee" atau "gak".
3. Tunggu analisis → harus muncul pertanyaan pertama.
4. Supabase → **Table Editor**: `transcripts` (apakah transkripnya benar?), `presentation_analyses` (kolom `metrics`, `language_findings`, `coverage_findings`). **Storage → audio**: rekaman sesi ini harus sudah hilang.
5. Coba deck yang tidak sesuai tema → muncul "Tidak sesuai" dan tombol **Tetap lanjut**.
6. Rekam diam beberapa detik → harus diminta rekam ulang.

Yang perlu dilaporkan: transkrip yang salah, kata "eee" yang hilang dari transkrip, temuan yang tidak masuk akal, dan lama analisis.

### 4.7 Mencoba ulang prompt (opsional, memakai kuota)
`npm run coba-ai` menjalankan prompt asli dengan data karangan; hasil di folder `.coba-ai/` (tidak ikut repo). Pakai setiap kali prompt atau modul diubah.

## Langkah 5 — Tanya jawab dan laporan

### 5.1 Uji satu sesi utuh
Restart `npm run dev`. Kalau kuota sesi habis, lihat 4.5.
1. Buat sesi dan presentasikan seperti 4.6. Setelah analisis, halaman pindah ke `/sesi/...`.
2. Pertanyaan dibacakan dan ditulis. Tekan **Mulai jawab** → bicara → **Selesai jawab**.
3. Coba satu jawaban bagus, satu jawaban mengelak ("mungkin, kayaknya"), dan satu "maaf saya tidak tahu".
4. Muat ulang halaman di tengah tanya jawab: harus lanjut di pertanyaan yang sama.
5. Setelah pertanyaan terakhir, laporan muncul sendiri. Periksa: skor masuk akal, bukti sesuai ucapan, saran berguna.
6. Buka **Riwayat** → sesi tampil dan bisa dibuka lagi.
7. Supabase → **Storage → audio**: tidak ada rekaman sesi ini.

Yang perlu dilaporkan: suara penguji tidak terdengar, pertanyaan atau penilaian yang tidak adil, lama menunggu setiap jawaban, dan pesan error.

### 5.2 Uji transkripsi kata penambal
1. Buka aplikasi **Perekam Suara** Windows, rekam ±30 detik bicara biasa dengan sengaja mengucapkan "eee" dan "emm" beberapa kali. Hitung berapa kali.
2. Simpan salinannya sebagai `d:\LOMBA SEVENT X\deck-uji\eee.m4a` (di luar repo).
3. Di terminal folder **PitchLab-AI** (PowerShell):
   ```
   $env:COBA_AUDIO="d:\LOMBA SEVENT X\deck-uji\eee.m4a"; $env:COBA_KASUS="X"; npm run coba-ai
   ```
4. Hasil di `.coba-ai/transkripsi.json`: bandingkan `kata_penambal` tanpa dan dengan pancingan terhadap hitunganmu.
5. Bersihkan: `Remove-Item Env:COBA_AUDIO, Env:COBA_KASUS`.

### 5.3 Uji kewajaran
1. Jalankan 2–3 sesi utuh dengan jenis acara berbeda.
2. Untuk tiap sesi, catat: pertanyaan masuk akal? skor sesuai penampilan? kutipan bukti benar? transkrip akurat?
3. Sertakan satu sesi dengan jawaban sengaja buruk, lalu bandingkan skornya.

## Langkah 6 — Uji fitur akhir dan submit

### 6.1 Uji fitur (di alamat produksi, laptop dan HP)
Kalau kuota sesi habis, lihat 4.5. Catat perangkat, browser, dan pesan yang muncul bila gagal.
1. **Deck contoh:** buat latihan → **Pakai deck contoh** (Lomba, Juri lomba, Teknik) → selesaikan satu sesi.
2. **Batas jawaban:** pada satu pertanyaan, biarkan rekaman berjalan. Pada 1:30 muncul peringatan, pada 2:00 jawaban terkirim sendiri.
3. **Nama:** setelah laporan, tekan **Selesai** → ubah nama → **Simpan dan selesai** → kartu di Riwayat memakai nama itu.
4. **Ulangi:** buka latihan → **Ulangi latihan ini**. Isian terkunci dan saran sebelumnya tampil. Setelah selesai, kartu menunjukkan 2 percobaan dan kedua laporan bisa dipilih.
5. **Cari:** ketik sebagian nama, lalu saring menurut jenis acara.
6. **Hapus latihan:** hapus satu latihan uji → hilang dari Riwayat; di Supabase → **Table Editor → sessions** barisnya tidak ada.
7. **Hapus akun:** pakai akun Google kedua, **bukan akun utama**. Akun → ketik HAPUS → kembali ke beranda; di Supabase → **Authentication → Users** akun itu hilang.
8. **HP:** izin mikrofon diminta, suara penguji terdengar, tombol pindah slide mudah ditekan, tidak ada gulir ke samping. Coba layar tegak dan mendatar. Bila ada iPhone, coba juga di Safari.
9. **Alamat salah:** saat sudah masuk, buka `<alamat>/tidak-ada` → "Halaman tidak ditemukan".

### 6.2 Cron
1. Buat string acak ≥ 32 karakter: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. Isi sebagai `CRON_SECRET` di `.env.local` dan Vercel.

### 6.3 Review bagian sensitif
Baca daftar di `06-keamanan-dan-privasi.md` §6 bersama asisten, terutama kebijakan RLS dan halaman privasi.

### 6.4 Proposal
1. Pakai template panitia **tanpa mengubah struktur**, maksimal 25 halaman (di luar cover, daftar pustaka, lampiran).
2. Diagram Use Case dan Activity: `09-diagram.md`. Wireframe/mockup: tangkapan layar aplikasi.
3. Data masalah dan landasan penilaian: `02-landasan-penilaian.md` (cek sumber sebelum mengutip).

### 6.5 Video
Maksimal 5 menit, unggah ke YouTube, judul: `Nama Tim | SoftDev - SEVENT X National Competition`. Rekam alur utuh; jangan tampilkan key, email, atau dashboard.

### 6.6 Surat dan submit
1. Isi surat pernyataan orisinalitas dari template.
2. Submit di sevent.zetech.id: URL website, link repo GitHub, proposal, surat, link video.
3. **Submit sedini mungkin** (waktu submit menjadi penentu bila skor sama).
4. Setelah submit, pastikan website tetap aktif sampai final (10 Desember). Buka minimal sekali tiap beberapa hari agar Supabase tidak dijeda.
