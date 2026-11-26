# Kontrak Frontend ↔ Backend — AI Penguji

Dokumen ini mengatur kerja frontend agar hasilnya bisa digabung tanpa merusak aplikasi.
Aplikasi: latihan presentasi dan tanya jawab dengan penguji AI. Tenggat lomba: **30 November 2026**.

## 0. Aturan emas
1. Frontend membuat **komponen tampilan**; logika (data, login, PDF, rekaman, AI) sudah dan akan ditangani backend.
2. Komponen tampilan menerima **props** dan memanggil **callback**. Tidak boleh `fetch`, Supabase, `pdf.js`, atau `MediaRecorder` di dalamnya.
3. Tipe props ada di `src/components/types.ts`. **Jangan diubah sendiri**; kalau kurang, minta backend.
4. Jangan menyentuh file di daftar "terlarang" (§3).
5. Jangan menambah library tanpa persetujuan (§2).
6. Sebelum PR: `lint`, `typecheck`, `test`, `build` harus lulus (§9).

## 1. Menyiapkan
```bash
git clone <alamat repo>
cd PitchLab-AI
git switch -c ui/desain      # dari main terbaru
npm ci                        # Node.js 22.13+ atau 24+
npm run dev                   # buka http://localhost:3000/pratinjau
```
- **Jangan memakai branch lama** `frontend`, `uiux`, atau `backend`: isinya struktur lama.
- `/pratinjau` terbuka **tanpa login dan tanpa `.env`**. Di situs produksi tidak bisa diakses.
- File pratinjau: `src/app/(public)/pratinjau/page.tsx` (boleh diubah bebas, boleh tambah subhalaman `pratinjau/...`).
- Komponen yang butuh state (checkbox, form) diuji dengan membuat komponen pembungkus `"use client"` di folder pratinjau.
- Data tiruan: `src/components/mock-data.ts`.
- Ingin mencoba alur asli (login, unggah)? Minta `.env.local` ke backend lewat jalur pribadi. **Jangan** dikirim di grup atau di-commit.

## 2. Teknologi
| Hal | Yang dipakai | Perhatian |
|---|---|---|
| Framework | Next.js 16 App Router, React 19 | Banyak berbeda dari versi lama; baca `node_modules/next/dist/docs/` |
| Bahasa | TypeScript strict | Tanpa `any` |
| CSS | **Tailwind v4** | **Tidak ada `tailwind.config.js`**; tema ditulis dengan `@theme` di `src/app/globals.css` |
| Komponen | Server Component secara default | Tambah `"use client"` hanya bila memakai state, event, atau API browser |
| Middleware | bernama `proxy.ts` | Milik backend |
| Gambar/ikon | `public/`, `next/image`, SVG inline | Library ikon, animasi, grafik, atau UI kit **harus disetujui dulu** |

Asisten AI yang kamu pakai juga wajib mengikuti `CLAUDE.md` dan dokumen ini.

## 3. Pembagian file
**Milik frontend (bebas diubah):**
- `src/components/**` kecuali `types.ts`
- `src/app/(public)/pratinjau/**`
- `src/app/globals.css`
- `src/app/layout.tsx` (pertahankan `lang="id"` dan `metadata`)
- `src/app/page.tsx` dan `src/app/(public)/kebijakan-privasi/page.tsx` (tampilan saja; **teks kebijakan jangan diubah** tanpa disepakati)
- `public/**`

**Terlarang diubah:**
- `src/app/api/**`, `src/app/auth/**`, `src/app/(app)/**`
- `src/features/**`, `src/lib/**`, `src/proxy.ts`, `src/components/types.ts`
- `supabase/**`, `modul-penilaian/**`, `prompt-ai/**`, `tests/**`, `scripts/**`
- `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `.env*`

`mock-data.ts` boleh ditambah; jangan menghapus ekspor yang ada.

**Pemasangan ke aplikasi asli dikerjakan backend:** file di `src/features/**` dan `(app)` akan mengganti tampilannya dengan komponenmu. Jadi kamu tidak perlu menyentuhnya.

## 4. Komponen yang diminta
Satu file per komponen di `src/components/`, nama file dan ekspor **persis** seperti tabel (named export). Props: tipe bernama `<Komponen>Props`.

| File (`src/components/`) | Ekspor | Keadaan yang wajib dirancang | Prioritas |
|---|---|---|---|
| `google-button-view.tsx` | `GoogleButtonView` | normal, sibuk, gagal | 1 |
| `consent-view.tsx` | `ConsentView` | belum dicentang (tombol mati), sibuk, error | 1 |
| `practice-header-view.tsx` | `PracticeHeaderView` | kuota ada, kuota 0 | 1 |
| `session-form-view.tsx` | `SessionFormView` | kosong, terisi, terkunci, sibuk, error | 1 |
| `deck-review-view.tsx` | `DeckReviewView` | tanpa penilaian AI, relevansi sesuai/sebagian/tidak, slide bermasalah, 40 slide | 1 |
| `mic-test-view.tsx` | `MicTestView` | idle, mendengar, terdeteksi, error izin | 1 |
| `presenter-view.tsx` | `PresenterView` | belum mulai, merekam, lewat waktu, slide pertama/terakhir | 1 |
| `upload-view.tsx` | `UploadView` | mengunggah, gagal + coba lagi | 1 |
| `analyzing-view.tsx` | `AnalyzingView` | memproses (bisa 30 detik), error | 2 |
| `qa-view.tsx` | `QaView` | `speaking`, `ready`, `recording`, `thinking`, pertanyaan lanjutan, error | 2 |
| `report-view.tsx` | `ReportView` | lengkap, aspek gagal diukur, aspek perkiraan, teks panjang | 2 |
| `history-view.tsx` | `HistoryView` | kosong, memuat, berisi, error | 3 |

Contoh bentuk:
```tsx
import type { UploadViewProps } from "@/components/types";

export function UploadView({ busy, error, onRetry }: UploadViewProps) {
  return (
    <section>
      <p role="status">{busy ? "Mengunggah rekaman..." : "Rekaman belum terunggah."}</p>
      {error && <p role="alert">{error}</p>}
      {!busy && <button type="button" onClick={onRetry}>Coba unggah lagi</button>}
    </section>
  );
}
```
Komponen yang memakai `onClick` dan sejenisnya dipakai dari Client Component; tambahkan `"use client"` bila komponen menyimpan state sendiri.

## 5. Aturan isi per komponen
**SessionFormView**
- Empat isian berurutan: jenis acara → role → tema → durasi, lalu file deck.
- Setiap dropdown punya pilihan kosong ("Pilih ..."). **Tidak ada nilai terpilih otomatis dari tampilan.**
- Role nonaktif sebelum jenis acara dipilih.
- Durasi: `<input type="number" min={1} max={15} step={1}>`, **tanpa nilai awal**.
- File: `accept="application/pdf,.pdf"`; tulis batas "PDF, maks. 20 MB, 40 slide".
- Wajib tampil: "Jangan unggah materi rahasia atau data pribadi."
- `locked` = semua isian mati kecuali file. Tombol mati bila `!canSubmit` atau `busy`.

**DeckReviewView**
- Susunan ditampilkan memakai `label`, bukan `id`. Status ditulis dengan teks ("ada (slide n)" / "tidak terbaca"), bukan warna saja.
- Butir `id === "sections_ordered"` ditulis "runtut" / "perlu dirapikan".
- `relevance === "tidak"`: tombol lanjut berbunyi "Tetap lanjut". `relevance === null`: tulis bahwa penilaian AI belum tersedia.

**Logo** ada di `public/logo.png`; pakai di navbar beranda (`<Image src="/logo.png" ... />`).

**PracticeHeaderView** — tombol keluar harus tetap:
```tsx
<form action="/auth/keluar" method="post"><button type="submit">Keluar</button></form>
```

**PresenterView**
- `<canvas ref={canvasRef}>` wajib ada, selalu terpasang, di dalam elemen pembungkus yang lebarnya penuh. Beri `className="block h-auto w-full"`.
- Waktu format `m:ss`; lewat waktu ditandai **teks** "Lewat waktu", bukan warna saja.
- Tombol keyboard (panah, spasi) sudah ditangani logika.

**QaView** — teks pertanyaan selalu terlihat; tampilkan "Pertanyaan {answeredCount+1} dari {targetCount}"; saat `thinking` tampilkan "Penguji sedang berpikir".

**ReportView** — wajib menampilkan: skor total; 11 aspek per kelompok; **bobot tiap aspek**; dasar bobot ("dari rubrik" atau "penalaran tim") beserta sumbernya; bukti (kutipan, menit:detik, nomor slide); `score: null` → "Tidak bisa diukur"; `is_estimate` → label "perkiraan"; tempo sebagai info tanpa skor; transkrip; `disclaimer`.

## 6. Layar dan rute (informasi)
| Rute | Layar | Status backend |
|---|---|---|
| `/` | Beranda | ada |
| `/masuk` | Masuk Google | ada |
| `/persetujuan` | Persetujuan 18+ dan data | ada |
| `/latihan` | Form → hasil deck → tes mic → presentasi → unggah → analisis | ada (tampilan sementara) |
| `/sesi/[id]` | Tanya jawab → laporan | ada (tampilan sementara) |
| `/riwayat` | Daftar sesi | ada (tampilan sementara) |
| `/kebijakan-privasi` | Kebijakan | ada |

## 7. Data dan API (informasi; komponen tampilan tidak memanggilnya)
Format error semua API: `{ "error": { "code": "...", "message": "pesan bahasa Indonesia", "request_id": "..." } }`.
Komponen cukup menampilkan string `error` dari props.

| Endpoint | Status |
|---|---|
| `GET /api/v1/health`, `GET /api/v1/modules`, `GET /api/v1/me`, `POST /api/v1/me/consents` | ada |
| `GET`/`POST /api/v1/sessions`, `GET /api/v1/sessions/{id}`, `POST .../deck`, `POST .../deck/override`, `POST .../recordings`, `POST .../presentation` | ada |
| `GET .../qa`, `POST .../qa/turns/{turnId}/answer`, `POST .../qa/end`, `GET`/`POST .../report` | ada |
| Hapus sesi dan akun | belum |

Logika tanya jawab, laporan, dan riwayat sudah ada di `src/features/`. **Jangan membuat ulang**; cukup komponen `QaView`, `ReportView`, `HistoryView` dengan props di `types.ts`. `deck`, `presentation`, `answer`, dan `POST report` wajib memakai header `Idempotency-Key`.

Rincian: `dokumen-proyek/05-kontrak-api.yaml`.

## 8. Desain dan aksesibilitas
- **Nyaman di HP (mulai lebar 360 px) dan desktop.** Ini nilai utama lomba kategori website. Tidak ada gulir ke samping.
- Semua teks bahasa Indonesia, menyapa pengguna dengan "kamu".
- Tombol dan target sentuh minimal ±44 px; fokus keyboard terlihat.
- Setiap input punya `<label>`; error memakai `role="alert"`, status memakai `role="status"`.
- Informasi tidak boleh hanya lewat warna; kontras teks cukup (WCAG AA).
- Teks panjang (judul slide, transkrip, nama) harus membungkus, tidak memotong layout.
- Render teks apa adanya. **Dilarang `dangerouslySetInnerHTML`.**
- Tidak ada `console.log` (lint akan gagal).

## 9. Git dan penggabungan
1. Commit kecil, contoh: `feat(ui): tampilan form sesi`.
2. Sering sinkron: `git fetch origin` lalu `git merge origin/main`.
3. Sebelum PR, semua harus lulus:
```bash
npm run lint
npm run typecheck
npm run test
npm run build
```
4. Cek tampilan di lebar 360 px dan 1280 px.
5. `git diff --stat origin/main` — pastikan tidak ada file terlarang yang berubah.
6. Push branch `ui/desain`, buat Pull Request ke `main`. **Backend yang meninjau dan menggabungkan.**
7. Jangan push langsung ke `main`, jangan `--force`.

## 10. Bila butuh perubahan
Tulis ke backend: komponen apa, data apa yang kurang, dan alasannya. Backend mengubah `types.ts` dan `mock-data.ts`, push ke `main`, lalu kamu `git merge origin/main`.
