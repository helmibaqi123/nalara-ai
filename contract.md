# Kontrak Frontend ↔ Backend — Nalara

Brief tampilan, diperbarui **27 November 2026**. Tenggat submit lomba: **30 November 2026**.

Alur dan logika aplikasi sudah **final** di `main` dengan tampilan sederhana. **Tugasmu hanya desain tampilannya.** Kirim PR bertahap (satu atau beberapa komponen), jangan tunggu semuanya selesai.

> **Nama aplikasi sekarang Nalara** (sebelumnya "AI Penguji"), situs `https://nalara-ai.vercel.app`. Di desainmu:
> - Ganti semua tulisan "AI Penguji" (wordmark navbar, footer, halaman masuk, `aria-label`) menjadi "Nalara".
> - Judul tab di `layout.tsx` persis: `Nalara — Latihan presentasi dan tanya jawab dengan penguji AI`.
> - Frasa "penguji AI" sebagai penjelasan tetap boleh. Logo `public/logo.png` ("n.") tidak berubah.

> **Status 27 November 2026:** desain dari branch `frontend` sudah dipasang backend di branch `integrasi-desain` (tanpa merge). Komponen yang belum ada di `frontend` (laporan, riwayat, halaman latihan, akun, pesan status, selesai, header) dibuat backend dengan gaya yang sama. Kolom "Dipasang di" pada §4 menunjukkan tempat tiap komponen dipakai. Perubahan desain berikutnya tetap mengikuti aturan di bawah.

## 0. Aturan emas
1. **Yang boleh berubah hanya desain**, dengan batas kelonggaran di §0a. Acuannya tampilan yang terpasang sekarang (kolom "Dipasang di" di §4). Pengecualian hanya landing page (§6).
2. Apa yang terjadi saat tombol ditekan, urutan langkah, dan isi tiap layar ditentukan logika dan tidak berubah.
3. Jangan menambah dialog, konfirmasi, langkah, atau layar baru. Konfirmasi yang sudah ada ("Akhiri tanya jawab?", "Hapus latihan ...?") memakai modal `useConfirm()` dari `components/confirm/confirm-provider.tsx` (bukan dialog browser). Umpan balik aksi yang hasilnya tidak langsung terlihat memakai toast `useToast()` dari `components/toast`; pesan toast tanpa data pribadi.
4. Kamu membuat **komponen tampilan**; data, login, PDF, rekaman, dan AI sudah ditangani backend. Komponen menerima **props** dan memanggil **callback**; tidak boleh `fetch`, Supabase, `pdf.js`, atau `MediaRecorder` di dalamnya.
5. Tipe props ada di `src/components/types.ts`. **Jangan diubah sendiri**; kalau kurang, minta backend.
6. Jangan menyentuh file terlarang (§3) dan jangan menambah library tanpa persetujuan.
7. Tidak ada fitur atau rute baru: tidak ada login email, akun demo, dashboard, atau profil. Tautan hanya ke rute di §7 (komponen lamamu masih ada yang menuju `/dashboard`).
8. Jangan menampilkan data karangan (skor, langkah proses, grafik) di aplikasi asli.

Ragu apakah sesuatu termasuk desain? Tanyakan ke backend dulu.

## 0a. Batas kelonggaran
| Hal | Bebas | Boleh, dengan syarat | Tetap (tidak boleh diubah) |
|---|---|---|---|
| **Gaya** | Warna, huruf (file lokal), ukuran, jarak, sudut, bayangan, ilustrasi, latar | Kontras WCAG AA; satu tema terang | — |
| **Teks tombol dan tautan** | — | Ikon di samping teks | **Semua kata-katanya**, termasuk teks saat sibuk ("Memeriksa deck...", "Menghapus..."). Panduan pengguna, video demo, dan proposal menyebut tombol dengan nama ini |
| **Teks yang dikutip di §5** | — | — | Persis, termasuk angka dan tanda baca: persetujuan, peringatan, status, label skor ("perkiraan", "Tidak bisa diukur"), "HAPUS" |
| **Teks dari props** (pertanyaan, pesan error, laporan, `message`, nama) | — | — | Ditampilkan apa adanya, tanpa dipotong, diringkas, atau ditulis ulang |
| **Teks lain** (judul bagian, petunjuk, keadaan kosong, penjelasan kecil) | — | Boleh ditulis ulang asal artinya sama, bahasa Indonesia, menyapa "kamu", tanpa janji atau fakta baru. Contoh: "Hasil pemeriksaan deck" → "Hasil cek deck" boleh; "Info (tidak dinilai)" harus tetap menyebut tidak dinilai | Kalimat yang dihapus seluruhnya |
| **Posisi tombol dan elemen** | Susunan di dalam satu layar: kiri/kanan, atas/bawah, kolom di desktop, kartu atau daftar | Aksi utama paling menonjol. Tombol hapus terpisah dari aksi utama dan tidak berwarna seperti aksi utama. Di HP, "Selesai presentasi" dan "Selesai jawab" terlihat tanpa menggulir (bilah bawah yang menempel boleh) | Elemen tidak pindah ke layar atau langkah lain. Contoh: kartu riwayat tetap hanya punya "Buka" |
| **Urutan** | Urutan bagian laporan dan isi layar lainnya | Laporan: skor total dan ringkasan paling atas, `disclaimer` tetap tampil. Peringatan "Jangan unggah..." dekat isian file | Urutan isian form: jenis acara → role → tema → durasi → deck. Urutan langkah latihan |
| **Tampil atau sembunyi** | Navigasi dilipat di HP | Boleh dilipat (buka-tutup): transkrip, daftar tanya jawab di laporan, daftar slide di hasil deck | Selain itu, semua yang tampil sekarang tetap tampil pada keadaan yang sama. Skor, bobot, dan bukti tiap aspek selalu terlihat |
| **Visual dari data props** | — | Batang skor, lingkaran skor total, bilah waktu (`elapsedMs`/`targetMs`/`maxMs`), progres pertanyaan, meter mikrofon (`level`). Angkanya tetap tertulis, tidak hanya warna | Grafik perbandingan antarpercobaan atau "naik/turun sekian poin" |
| **Penanda langkah** | — | Penanda statis di layar latihan: Form → Cek deck → Mikrofon → Presentasi → Analisis | Langkah baru |
| **Ikon dan animasi** | Ikon pendamping teks; animasi hiasan | Tombol hanya-ikon hanya untuk tutup/menu, wajib `aria-label`. Animasi singkat, tidak menunda aksi, hormati `prefers-reduced-motion` | Ikon atau animasi yang menyiratkan data yang tidak ada (mis. gelombang yang seolah merekam saat tidak merekam) |
| **Format angka** | — | — | Skor dibulatkan tanpa desimal, waktu `m:ss`, bobot dalam persen, tanggal dari `formatDate` |
| **Keadaan tombol** | Gaya saat mati, fokus, ditekan | — | Kapan tombol mati atau aktif |

## 1. Memindahkan desain yang sudah kamu buat
Branch `frontend` lama berbasis `main` yang sudah jauh berbeda. **Jangan di-merge.** Ambil file tampilannya saja:

```bash
git fetch origin
git switch main
git pull
git switch -c ui/desain
git checkout origin/frontend -- \
  src/components/analysis src/components/analyzing-view.tsx \
  src/components/auth-split-layout.tsx src/components/auth-wave-backdrop.tsx \
  src/components/consent-view.tsx src/components/deck src/components/deck-review-view.tsx \
  src/components/google-button-view.tsx src/components/landing \
  src/components/mic src/components/mic-test-view.tsx \
  src/components/presentation src/components/presenter-view.tsx \
  src/components/qa src/components/qa-view.tsx src/components/session \
  src/components/upload-view.tsx \
  public/fonts public/wave-fallback.svg \
  src/app/globals.css src/app/layout.tsx src/app/page.tsx
npm ci
npm run typecheck
npm run build
```

**Tidak dipindahkan:** semua perubahan di `src/features/`, `src/app/(app)/`, `next.config.ts`, `types.ts`, `mock-data.ts`; login email; dashboard; halaman profil dan riwayat bentuk lama (buat ulang sebagai `AccountView` dan `HistoryView`); gambar desain besar di `dokumen-proyek/design/` (repo ini akan publik; simpan di luar repo).

## 2. Menyiapkan dan teknologi
```bash
npm run dev        # http://localhost:3000/pratinjau
```
- `/pratinjau` terbuka **tanpa login dan tanpa `.env`**, hanya saat development. Boleh tambah subhalaman `pratinjau/...`.
- Data tiruan: `src/components/mock-data.ts`.
- Ingin mencoba alur asli? Minta `.env.local` ke backend lewat jalur pribadi. **Jangan** dikirim di grup atau di-commit.

| Hal | Yang dipakai | Perhatian |
|---|---|---|
| Framework | Next.js 16 App Router, React 19 | Banyak berbeda dari versi lama; baca `node_modules/next/dist/docs/` |
| Bahasa | TypeScript strict | Tanpa `any` |
| CSS | Tailwind v4, atau CSS Module | Tidak ada `tailwind.config.js` (tema lewat `@theme` di `globals.css`). CSS Module sudah diatur, **jangan ubah `next.config.ts`** |
| Font, gambar, ikon | `public/`, `next/font/local`, `next/image`, SVG inline | Library ikon, animasi, grafik, atau UI kit harus disetujui dulu |
| Sumber luar | **Diblokir** oleh header keamanan | Tidak bisa memakai font/gambar/script dari alamat lain atau iframe (mis. embed YouTube). Simpan semuanya di repo |

Node.js 22.13+ atau 24+. Asisten AI yang kamu pakai juga wajib mengikuti `CLAUDE.md` dan dokumen ini.

## 3. Pembagian file
**Milik frontend:**
- `src/components/**` kecuali `types.ts` (`mock-data.ts` boleh ditambah, jangan hapus ekspornya)
- `src/app/(public)/pratinjau/**`, `src/app/globals.css`
- `src/app/layout.tsx` (pertahankan `lang="id"`)
- `src/app/page.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`, `src/app/icon.png`, `src/app/apple-icon.png`
- `src/app/(public)/kebijakan-privasi/page.tsx` (tampilan saja; **teks jangan diubah** tanpa disepakati)
- `public/**` (jangan hapus `logo.png` dan `contoh-deck.pdf`)

**Terlarang:** `src/app/api/**`, `src/app/auth/**`, `src/app/(app)/**`, `src/features/**`, `src/lib/**`, `src/proxy.ts`, `src/components/types.ts`, `supabase/**`, `modul-penilaian/**`, `prompt-ai/**`, `tests/**`, `scripts/**`, `package*.json`, `next.config.ts`, `tsconfig.json`, `vercel.json`, `.env*`.

**Pemasangan ke aplikasi dikerjakan backend.** Kamu cukup menyerahkan komponennya.

## 4. Komponen
Satu file per komponen di `src/components/`, nama file dan named export **persis** seperti tabel. Props memakai tipe `<Komponen>Props`. Kolom "Dipasang di" menunjukkan file logika yang memakai komponen itu: baca untuk melihat perilakunya, jangan diubah.

**Urutan:** (1) yang sudah ada di branch-mu, (2) form dan laporan, (3) sisanya, (4) landing page.

| File | Ekspor | Keadaan yang wajib | Dipasang di (`src/`) | Urutan |
|---|---|---|---|---|
| `auth-split-layout.tsx` | `AuthSplitLayout`, `StepIndicator` | dengan isi tombol Google, dengan isi persetujuan | `app/(public)/masuk/page.tsx`, `app/(app)/persetujuan/page.tsx` | 1 |
| `google-button-view.tsx` | `GoogleButtonView` | normal, sibuk, gagal | `features/auth/google-button.tsx` | 1 |
| `consent-view.tsx` | `ConsentView` | belum dicentang, sibuk, error | `features/consent/consent-form.tsx` | 1 |
| `deck-review-view.tsx` | `DeckReviewView` | tanpa penilaian AI, sesuai/sebagian/tidak, slide bermasalah, 40 slide, sibuk, error | `features/practice/practice-flow.tsx` | 1 |
| `mic-test-view.tsx` | `MicTestView` | idle, mendengar, terdeteksi, error izin | `features/recording/mic-test.tsx` | 1 |
| `presenter-view.tsx` | `PresenterView` | belum mulai, merekam, lewat waktu, slide pertama/terakhir | `features/recording/presenter.tsx` | 1 |
| `upload-view.tsx` | `UploadView` | mengunggah, gagal | `features/practice/practice-flow.tsx` | 1 |
| `analyzing-view.tsx` | `AnalyzingView` | memproses, gagal (bisa/tidak bisa coba lagi) | `features/practice/practice-flow.tsx` | 1 |
| `qa-view.tsx` | `QaView` | `speaking`, `ready`, `recording`, peringatan waktu, `thinking`, lanjutan, kirim ulang, error | `features/qa/qa-session.tsx` | 1 |
| `session-form-view.tsx` | `SessionFormView` | kosong, terisi, deck contoh, terkunci, sibuk, error | `features/practice/practice-flow.tsx` | 2 |
| `report-view.tsx` | `ReportView` | lengkap, aspek gagal diukur, aspek perkiraan, teks panjang | `features/report/report-loader.tsx` | 2 |
| `app-shell-view.tsx` | `AppShellView` | isi pendek, isi panjang | `app/(app)/*/page.tsx` (navigasi: `dashboard/app-navbar.tsx`) | 2 |
| `practice-header-view.tsx` | `PracticeHeaderView` | kuota ada, kuota 0, nama panjang | `app/(app)/latihan/page.tsx` | 2 |
| `session-header-view.tsx` | `SessionHeaderView` | nama pendek, nama panjang | `app/(app)/sesi/[sessionId]/page.tsx` | 2 |
| `status-view.tsx` | `StatusView` | status, memuat, gagal + tombol, dengan tautan | `features/report/report-loader.tsx`, `features/qa/qa-session.tsx`, `features/session/session-screen.tsx`, `features/history/practice-screen.tsx` | 2 |
| `history-view.tsx` | `HistoryView` | memuat, kosong, tidak ada yang cocok, berisi, error | `features/history/history-list.tsx` | 3 |
| `practice-view.tsx` | `PracticeView` | 1 percobaan, banyak percobaan, ubah nama, error | `features/history/practice-screen.tsx` | 3 |
| `finish-view.tsx` | `FinishView` | pilihan, memberi nama, menyimpan, error | `features/session/session-screen.tsx` | 3 |
| `repeat-notice-view.tsx` | `RepeatNoticeView` | ada saran, tanpa saran, belum ada laporan | `features/practice/practice-flow.tsx` | 3 |
| `account-view.tsx` | `AccountView` | normal, teks konfirmasi benar, menghapus, error | `features/account/account-screen.tsx` | 3 |

Halaman milikmu juga mengikuti aturan isi yang sama: `not-found.tsx`, `error.tsx`, dan `kebijakan-privasi` (teks dan tombolnya tetap, hanya tampilannya). Untuk teks di luar `features/`: header sesi di `app/(app)/sesi/[sessionId]/page.tsx`, kuota habis di `practice-header-view.tsx`, judul halaman masuk di `app/(public)/masuk/page.tsx`, judul persetujuan di `consent-view.tsx`.

Props opsional tambahan yang diisi backend (didefinisikan di file komponennya, bukan di `types.ts`): `DeckReviewView` — `meta`, `idealWords`, `idealFontPt`; `QaView` — `roleLabel`, `warningMs`.

### Props di luar `types.ts`
Backend hanya mengisi props di `types.ts`. Komponen lamamu punya props tambahan; **hapus props itu beserta elemen yang memakainya**, karena menambah informasi, tombol, atau langkah yang tidak ada di aplikasi. Contohnya:
- **AnalyzingView:** langkah analisis, metrik presentasi, layar "analisis selesai, mulai tanya jawab". Setelah analisis, aplikasi langsung pindah ke tanya jawab.
- **MicTestView:** ringkasan sesi (durasi, role, jumlah slide), "Tes ulang", "Muat ulang". Kategori level boleh tetap ada asal dihitung dari `level`.
- **PresenterView:** dialog konfirmasi selesai, indikator mikrofon, pesan slide atau rekaman gagal. "Selesai presentasi" langsung menghentikan rekaman.
- **QaView:** label role, nomor slide, kartu proses penilaian, "Coba lagi".
- **DeckReviewView:** temuan istilah.

Bentuk gelombang atau animasi suara boleh, asal hanya hiasan dan tidak menyiratkan data yang tidak ada.

## 5. Aturan isi per komponen
Teks dalam tanda kutip di bagian ini wajib persis (§0a). Teks tombol yang tidak dikutip di sini tetap wajib sama dengan "Contoh sekarang".

**AppShellView** — kerangka semua halaman setelah login: navigasi lalu `children` di dalam `<main>`. Navigasi: logo (`/logo.png`) ke `/`, "Latihan baru" (`/latihan`), "Riwayat" (`/riwayat`), "Akun" (`/akun`). Di HP menu boleh dilipat, tetapi keempatnya tetap bisa dicapai. Tombol keluar ada di halaman Akun.

**AuthSplitLayout** — kerangka `/masuk` dan `/persetujuan`: panel merek di samping, lalu `children`. Tanpa navigasi aplikasi; tautan ke beranda dan kebijakan privasi boleh. Judul `<h1>` tetap "Masuk ke Nalara" (halaman masuk) dan "Sebelum mulai" (`ConsentView`); `StepIndicator` menandai langkah 1 dan 2 dari 2.

**GoogleButtonView** — hanya Google. Sibuk: "Menghubungkan...". `failed` juga dipakai saat proses masuk gagal setelah kembali dari Google.

**ConsentView** — dua centang; tombol mati sampai keduanya dicentang; `text` ditampilkan apa adanya.

**PracticeHeaderView** — sapaan dan "Sisa sesi latihan 24 jam ini: x dari y". Saat `remaining` 0 tambahkan "Kuota habis. Coba lagi setelah 24 jam dari sesi pertama hari ini." `name` bisa berupa alamat email panjang: harus membungkus.

**SessionHeaderView** — nama latihan, lalu `settings · date` lebih kecil. Bukan `<h1>` (judul halaman ada di laporan atau tanya jawab).

**StatusView** — satu pesan dengan `role` sesuai `tone`; `busy` boleh diberi animasi memuat (hormati `prefers-reduced-motion`). `action` dengan `href` → `<Link>`, dengan `onAction` → `<button>`. Dipakai antara lain untuk: "Memuat pertanyaan", "Menyiapkan laporan", pesan gagal + "Coba lagi", "Sesi ini tidak bisa dilanjutkan" + "Mulai latihan baru", dan percobaan yang tanya jawabnya belum selesai + "Lanjutkan".

**SessionFormView**
- Urutan: jenis acara → role → tema → durasi → file deck.
- Dropdown punya pilihan kosong ("Pilih ..."), tanpa nilai terpilih otomatis. Role mati sebelum jenis acara dipilih.
- Durasi: `<input type="number" min={1} max={15} step={1}>`, tanpa nilai awal.
- File: `accept="application/pdf,.pdf"`, tulis "PDF, maks. 20 MB, 40 slide"; `required` hanya bila `fileName` kosong.
- Tombol "Pakai deck contoh" (`onUseSample`) dan tautan "Unduh deck contoh" (`<a href={sampleHref} download>`). Tampilkan `fileName`; bila `contoh-deck.pdf`, tulis "Deck contoh dipilih (data karangan). Cocok dicoba dengan Lomba, Juri lomba, tema Teknik."
- Wajib tampil: "Jangan unggah materi rahasia atau data pribadi."
- `locked`: semua isian mati kecuali file. Tombol "Periksa deck" mati bila `!canSubmit` atau `busy`.

**RepeatNoticeView** — "Mengulang {name}" dan tautan "Buat latihan baru" (`/latihan`). Bila `previous` ada: "Fokus latihan kali ini (percobaan n, skor s)" beserta daftar `label` + `advice`; daftar kosong → "Tidak ada saran khusus pada percobaan itu."

**DeckReviewView**
- Susunan ditampilkan memakai `label`, bukan `id`: "ada (slide n)" / "tidak terbaca". `id === "sections_ordered"`: "runtut" / "perlu dirapikan".
- `relevance === "tidak"`: tombol lanjut berbunyi "Tetap lanjut". `null`: tulis bahwa penilaian AI belum tersedia.
- `busy` mematikan tombol; `error` ditampilkan.

**MicTestView** — "Aktifkan mikrofon" (`onStart`); batang `level` (0–1); tombol lanjut aktif hanya bila `detected`.

**PresenterView**
- `<canvas ref={canvasRef} className="block h-auto w-full">` wajib selalu terpasang di pembungkus selebar penuh.
- Waktu `m:ss`; lewat waktu ditandai **teks** "Lewat waktu".
- Di HP, "Sebelumnya" dan "Berikutnya" tetap sebaris. Tombol keyboard sudah ditangani logika.

**UploadView** — "Mengunggah rekaman..." atau "Rekaman belum terunggah." dengan "Coba unggah lagi" bila tidak `busy`.

**AnalyzingView** — saat `busy`: beri tahu bisa sekitar satu menit dan halaman jangan ditutup. Selain itu: "Coba analisis lagi" (hanya bila `canRetry`) dan "Rekam ulang".

**QaView**
- Pertanyaan selalu terlihat; "Pertanyaan {answeredCount+1} dari {targetCount}", "(lanjutan)" bila `isFollowup`.
- `speaking`/`ready`: "Mulai jawab", "Putar ulang", dan "Akhiri tanya jawab" (hanya bila `answeredCount > 0` atau `isFollowup`).
- `recording`: "m:ss dari 2:00" (dari `elapsedMs` dan `maxMs`), peringatan `role="alert"` saat sisa ≤ 30 detik, "Selesai jawab".
- `thinking`: "Penguji sedang berpikir."
- `canResend` saat `speaking`/`ready`: "Kirim ulang jawaban terakhir".

**ReportView** — skor total; 11 aspek per kelompok; **bobot tiap aspek**; dasar bobot ("dari rubrik" / "penalaran tim") dan sumbernya; bukti (kutipan, menit:detik, nomor slide); `score: null` → "Tidak bisa diukur"; `is_estimate` → "perkiraan"; saran; tempo sebagai info tanpa skor; tanya jawab; transkrip; `disclaimer`.

**FinishView** — `naming` false: "Laporan sudah tersimpan di riwayat.", "Ulangi latihan ini", "Selesai". `naming` true: isian nama (maks. 80) dan "Simpan dan selesai".

**HistoryView**
- Kotak cari dan pilihan jenis acara (`""` = semua). `items` sudah disaring dan terurut.
- Satu kartu per latihan: nama (`practiceName` dari `@/lib/practice-name`), jenis acara · role · tema · durasi, tanggal terakhir (`formatDate`), jumlah percobaan, dan status percobaan terbaru: "Skor terakhir N" / "Menunggu laporan" / "Tanya jawab x dari y".
- **Hanya tombol "Buka"** di kartu.

**PracticeView** — nama + "Ubah nama", `settings`, "Ulangi latihan ini", "Hapus latihan" (konfirmasi ditangani logika), lalu `children`. Pemilih percobaan **hanya bila ada 2 atau lebih** (skor atau "belum selesai", tanggal). Jangan menampilkan klaim "naik/turun sekian poin".

**AccountView** — nama, email, sisa kuota, tautan `/kebijakan-privasi`, tombol keluar yang bentuknya tetap:
```tsx
<form action="/auth/keluar" method="post"><button type="submit">Keluar</button></form>
```
dan hapus akun: isian "HAPUS"; tombol mati kecuali `confirmText === "HAPUS"` dan tidak `deleting`.

## 6. Landing page (digabung paling akhir)
Satu-satunya halaman yang isinya boleh ditulis ulang, karena fungsinya menjelaskan aplikasi. Fungsinya tetap sama:
- Tombol hanya menuju halaman yang ada: `/latihan`, `/masuk`, `/kebijakan-privasi`, atau anchor di halaman itu sendiri. Tidak ada isian atau fitur yang menyimpan apa pun.
- Hapus "Coba akun demo" (tidak ada akun demo; deck contoh sudah ada di `/latihan`) dan "Syarat layanan" (dokumennya tidak ada).
- Bagian "Yang diukur" harus memakai nama aspek asli:
  - dihitung sistem: Kesigapan menjawab, Waktu dan proporsi, Terpaku pada slide, Kata penambal (perkiraan), Keterbacaan dan keringkasan slide;
  - dinilai AI dengan bukti: Ketepatan jawaban, Penguasaan materi, Cara menjawab, Struktur dan alur, Bahasa dan sikap, Cakupan materi dan angka;
  - Kecepatan bicara hanya info, tidak dinilai.
- Tetap tampil: tautan kebijakan privasi dan keterangan "bukan penilaian resmi".
- Jangan menulis klaim yang tidak bisa dibuktikan (jumlah pengguna, testimoni, akurasi).

## 7. Layar dan rute
| Rute | Layar |
|---|---|
| `/` | Beranda |
| `/masuk` | Masuk Google |
| `/persetujuan` | Persetujuan 18+ dan data |
| `/latihan` (`?ulang=<id>` saat mengulang) | Header → form → hasil deck → tes mikrofon → presentasi → unggah → analisis |
| `/sesi/[id]` | Tanya jawab → laporan → selesai |
| `/riwayat` | Daftar latihan |
| `/riwayat/[id]` | Satu latihan dan laporannya |
| `/akun` | Akun |
| `/kebijakan-privasi` | Kebijakan |

Semua halaman setelah login memakai `AppShellView`, kecuali `/persetujuan` yang memakai `AuthLayoutView`. API ada di `dokumen-proyek/05-kontrak-api.yaml`; komponen tampilan tidak memanggilnya.

## 8. Desain dan aksesibilitas
- **Nyaman di HP (mulai lebar 360 px) dan desktop.** Ini nilai utama kategori website. Tidak ada gulir ke samping.
- Bahasa Indonesia, menyapa dengan "kamu".
- Target sentuh minimal ±44 px; fokus keyboard terlihat.
- Setiap input punya `<label>`; error `role="alert"`, status `role="status"`.
- Informasi tidak hanya lewat warna; kontras WCAG AA.
- Teks panjang tanpa spasi (judul slide, email, transkrip) harus membungkus (`break-words`, dan `min-w-0` pada anak flex).
- Render teks apa adanya; **dilarang `dangerouslySetInnerHTML`**. Tanpa `console.log`.

## 9. Git dan penggabungan
1. Commit kecil, contoh `feat(ui): tampilan tanya jawab`. Sering `git fetch origin` lalu `git merge origin/main`.
2. Sebelum PR semua harus lulus: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.
3. Cek lebar 360 px dan 1280 px.
4. `git diff --stat origin/main`: pastikan tidak ada file terlarang.
5. Push `ui/desain`, buat Pull Request ke `main`. **Backend meninjau dan menggabungkan.** Jangan push ke `main`, jangan `--force`.

## 10. Bila butuh perubahan
Tulis ke backend: komponen apa, data apa yang kurang, dan alasannya.
