# Kebutuhan Produk (PRD) — Nalara

> Versi 0.3 · 27 Nov 2026. Dasar penilaian: [02-landasan-penilaian.md](02-landasan-penilaian.md).

## 1. Ringkasan
Simulator penguji berbasis AI untuk mahasiswa S1/D4/D3 usia 18+. Pengguna mengunggah deck, mempresentasikannya dengan suara, menjawab pertanyaan lisan dari penguji AI, lalu menerima skor per aspek beserta bukti dan saran.

- Lomba: Software Development SEVENT X, kategori **website**. Subtema SDG 4 Quality Education (pendukung SDG 8).
- Tenggat submit: **30 November 2026**.
- Prinsip: **kode menghitung angka, LLM memahami makna**.

## 2. Alur pengguna
1. Masuk dengan Google.
2. Setujui usia 18+ dan pemrosesan data (sekali per versi).
3. Isi form berurutan: **jenis acara → role → tema → durasi → deck PDF**.
4. Deck diperiksa; umpan balik ditampilkan.
5. Tes mikrofon.
6. Presentasi sambil direkam, pindah slide dengan tombol.
7. Tanya jawab lisan.
8. Laporan. Tersimpan otomatis di riwayat; tombol **Ulangi latihan ini** atau **Selesai** (sekalian memberi nama).

## 3. Form
| Isian | Aturan |
|---|---|
| Jenis acara | Dropdown: seminar proposal, sidang skripsi/TA, presentasi proyek (termasuk proyek magang), lomba, presentasi kelas, lainnya |
| Role | Dropdown, hanya yang cocok dengan jenis acara (`modul-penilaian/jenis-acara.json`) |
| Tema | Pendidikan, sosial, ekonomi, teknik, kesehatan (beta), lainnya |
| Durasi | **Angka menit bulat diisi pengguna**, 1–15, tanpa nilai terisi otomatis |
| Deck | PDF saja, ≤ 20 MB, ≤ 40 slide, harus berisi teks |

Tidak ada kolom catatan atau rubrik khusus.

Kalimat persetujuan:
> "Rekaman suaramu ditranskripsi oleh Groq; teks slide dan transkripmu dinilai oleh Google Gemini. Pada layanan gratis, Google dapat memakai data tersebut untuk mengembangkan produknya, dan peninjau manusia dapat membacanya. Jangan unggah atau ucapkan materi rahasia maupun data pribadi."

## 4. Fitur MVP
- **F1 Masuk dan persetujuan** — Google saja.
- **F2 Form sesi** — §3; kuota 3 sesi per akun per 24 jam.
- **F3 Cek deck** — pdf.js di browser (PDF tidak diunggah); metrik kode; LLM: relevansi (`sesuai`/`sebagian`/`tidak`) dan susunan.
- **F4 Tes mikrofon** — indikator level, peringatan suara pelan, pesan jika izin ditolak atau browser tidak didukung.
- **F5 Presentasi** — slide tampil, timer, waktu pindah slide dicatat, berhenti paksa di target + 3 menit.
- **F6 Analisis presentasi** — transkripsi dengan waktu per kata, audio dihapus, metrik kode, tinjauan LLM, penyusunan pertanyaan.
- **F7 Tanya jawab** — 3–4 pertanyaan utama sesuai role, dibacakan dan ditulis, maks. 1 lanjutan per pertanyaan. Tiap jawaban (termasuk lanjutan) maks. **2 menit**: hitungan tampil, peringatan 30 detik terakhir, terkirim otomatis, server menolak yang lebih.
- **F8 Laporan** — skor total dan 11 aspek, bobot dan dasarnya, bukti (kutipan, menit, nomor slide), saran, transkrip; tempo sebagai info.
- **F9 Riwayat** — daftar latihan (§4a).
- **F10 Hapus data** — hapus latihan, hapus akun (halaman Akun, ketik konfirmasi).
- **F11 Deck contoh** — agar juri bisa langsung mencoba.
- **F12 Ulangi latihan** — §4a.

Tampilan harus nyaman di **HP dan desktop**.

## 4a. Latihan, percobaan, dan riwayat
Satu **latihan** berisi satu atau lebih **percobaan**; tiap percobaan adalah sesi dengan laporan utuh sendiri (tidak digabung).

**Nama latihan**
- Terisi otomatis dari judul slide pertama; bila tidak ada, "jenis acara · tema · tanggal".
- Bisa diubah saat menekan **Selesai** dan kapan saja dari halaman latihan. Melekat pada latihan, tidak diisi lagi saat mengulang.
- Judul disimpan walau teks slide dihapus; sebutkan di halaman privasi.

**Ulangi**
- Jenis acara, role, tema, durasi **terkunci**; deck PDF diunggah ulang (tidak disimpan) dan dinilai lagi.
- Sebelum presentasi ditampilkan 3 saran utama percobaan sebelumnya.
- Memakai kuota (3 sesi per 24 jam).
- Skor antarpercobaan ditampilkan berdampingan, **tanpa** klaim "naik sekian poin".

**Halaman riwayat**
- Satu kartu per latihan: nama; jenis acara · role · tema · durasi; tanggal terakhir; jumlah percobaan; skor terakhir (atau "tanya jawab x dari y" / "menunggu laporan").
- Satu tombol di kartu: **Buka**. Urutan: terakhir dilatih paling atas.
- Pencarian nama dan pilihan jenis acara.
- Percobaan yang berhenti sebelum tanya jawab tidak ditampilkan dan tidak dihitung (kuotanya tetap terpakai).

**Halaman latihan (setelah Buka)**
- Nama (bisa diubah), pengaturan, **Ulangi latihan ini**, **Hapus** (menghapus seluruh latihan beserta percobaannya).
- Pilihan percobaan hanya bila ≥ 2 (terbaru terpilih); di bawahnya laporan lengkap percobaan itu, atau **Lanjutkan** bila tanya jawabnya belum selesai.

## 5. Tidak dibangun
PPTX langsung, animasi/video slide, kamera/gestur, intonasi, percakapan real-time, kolom rubrik khusus, grafik statistik, profil yang bisa diedit, akun demo bersandi, login selain Google, provider cadangan, pembayaran, aplikasi native, bahasa selain Indonesia.

Jenis acara magang/KP tidak disediakan (pakai "presentasi proyek" atau "lainnya").

## 6. Kriteria penerimaan
**Masuk**
- AC-1 Halaman selain beranda, masuk, dan kebijakan privasi tidak bisa dibuka tanpa login.
- AC-2 Tanpa persetujuan tidak bisa membuat sesi (API menolak 403).

**Form**
- AC-3 Role yang tidak diizinkan untuk jenis acara ditolak server.
- AC-4 Durasi kosong, bukan bilangan bulat, atau di luar 1–15 ditolak.
- AC-5 File bukan PDF, > 20 MB, > 40 halaman, atau tanpa teks ditolak dengan pesan jelas.
- AC-6 Sesi ke-4 dalam 24 jam ditolak (429).

**Deck**
- AC-7 Tiap slide punya jumlah kata dan ukuran huruf terkecil (dinormalkan).
- AC-8 Relevansi `tidak` memberi pilihan ganti deck atau tetap lanjut.
- AC-9 Instruksi tersembunyi di deck diperlakukan sebagai data.

**Presentasi**
- AC-10 Izin mikrofon ditolak → presentasi tidak dimulai.
- AC-11 Setiap pindah slide tercatat dalam ms dari awal rekaman.
- AC-12 Unggah gagal bisa diulang tanpa merekam ulang.
- AC-13 Audio tidak tersisa di storage setelah ditranskripsi.

**Tanya jawab**
- AC-14 Lanjutan hanya bila inti tak terjawab, menebak, atau dangkal, maksimal sekali.
- AC-15 Kutipan bukti yang tidak ada di transkrip dibuang (dicek kode).
- AC-16 Klik ganda "Selesai jawab" menghasilkan satu penilaian.

**Laporan**
- AC-17 Skor dihitung kode sesuai `rubrik-dan-bobot.json`; hasil sama untuk input sama.
- AC-18 Bobot tiap aspek dan dasarnya tampil.
- AC-19 Aspek yang gagal diukur ditandai dan bobotnya dibagi ulang.

**Keamanan**
- AC-20 Pengguna A tidak bisa membaca sesi pengguna B (404).

**Riwayat dan jawaban**
- AC-21 Jawaban lebih dari 2 menit tidak bisa direkam maupun diterima server.
- AC-22 Mengulang latihan tidak bisa mengubah jenis acara, role, tema, atau durasi (ditentukan server).
- AC-23 Laporan percobaan lama tidak berubah setelah latihan diulang.
- AC-24 Percobaan tanpa tanya jawab tidak tampil di riwayat.
- AC-25 Menghapus latihan atau akun juga menghapus file yang tersisa. Menghapus latihan tidak mengembalikan kuota harian. (Batas yang diketahui: menghapus akun lalu masuk lagi memulai kuota baru.)
- AC-26 Pengguna A tidak bisa mengulangi, mengganti nama, atau menghapus latihan pengguna B (404).

## 7. Batas dan risiko
- Kuota gratis dibagi semua pengguna: Gemini 500 permintaan per hari dan Groq 28.800 detik audio per hari. Batas Groq lebih ketat: sekitar 30 sesi utuh per hari.
- Transkripsi dan kata penambal baru diuji pada beberapa rekaman satu pembicara (kata penambal 4 dari 4 dengan pancingan); belum diuji pada banyak pembicara.
- Ambang belum dikalibrasi.
- Menghapus akun lalu masuk lagi memulai kuota baru (diterima).
