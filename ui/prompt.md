# Prompt FigCraft — AI Penguji

Desain UI/UX AI Penguji dibuat langsung di Figma lewat FigCraft. File ini berisi semua prompt, urut dari awal sampai akhir.

## Cara pakai

1. Kirim **satu prompt per kali**. Tunggu FigCraft selesai (label "Claude Code (agent)" hilang), cek hasilnya, baru kirim berikutnya.
2. Kalau hasil satu prompt kurang pas, perbaiki dengan instruksi pendek (mis. "judul hero kurang besar"), jangan kirim ulang seluruh prompt.
3. Prompt 7–20 menimpa frame yang sudah ada, jadi aman dikirim walaupun layarnya pernah dibuat.

## Persiapan

Font sudah terpasang di Mac (lewat Font Book), lalu Figma dibuka ulang (Cmd + Q):
- **Bricolage Grotesque**: judul dan angka
- **Fraunces** (Italic): aksen 1–2 kata dan "Catatan penguji"
- **Plus Jakarta Sans**: teks UI dan isi

Palet: navy `#3B5183` · rust `#833514` · butter `#F5E283` · cream `#FBF8F1` · teks `#1E2433`.

## Status

| No | Isi | Status | Catatan |
|---|---|---|---|
| Kiriman 1 | Design System + Landing | ✅ Sudah | |
| Kiriman 2 | Masuk, persetujuan, halaman pendukung | ✅ Sudah | Halaman pendukung diperbarui di Prompt 19 |
| Kiriman 3 | Dashboard, riwayat, profil | ✅ Sudah | Diganti Prompt 14 (Profil jadi halaman utama, sesuai recap) |
| Kiriman 4 | Form latihan + hasil cek deck | ✅ Sudah | Diganti Prompt 16 dan 17 (form satu halaman, dropdown) |
| Kiriman 5 | Cek suara + presentasi | ✅ Sudah | Presentasi dibuat lebih detail di Prompt 7 |
| Kiriman 6 | Analisis + tanya jawab | ✅ Sudah | Analisis diganti transisi (Prompt 8); tanya jawab lebih detail di Prompt 9 |
| Prompt 7 | Presentasi | ✅ Sudah | Boleh dilewati kalau hasil Kiriman 5 sudah oke |
| Prompt 8 | Transisi ke tanya jawab | ⏳ | |
| Prompt 9 | Tanya jawab | ⏳ | Boleh dilewati kalau hasil Kiriman 6 sudah oke |
| Prompt 10 | Komponen visualisasi data | ⏳ | |
| Prompt 11 | Laporan bagian atas | ⏳ | |
| Prompt 12 | Laporan bagian bawah | ⏳ | |
| Prompt 13 | Laporan mobile | ⏳ | |
| Prompt 14 | Profil (halaman utama) | ⏳ | |
| Prompt 15 | Kenalan dulu + header | ⏳ | |
| Prompt 16 | Latihan baru (form satu halaman) | ⏳ | |
| Prompt 17 | Hasil cek deck | ⏳ | |
| Prompt 18 | Landing "Yang diukur" | ⏳ | |
| Prompt 19 | Halaman pendukung | ⏳ | |
| Prompt 20 | Periksa semua | ⏳ | Paling terakhir |

## Alur akhir (sesuai recap)

Landing → Masuk → Persetujuan → Kenalan dulu → **Profil** → Latihan baru → Hasil cek deck → Cek suara → Presentasi → Transisi → Tanya jawab → Laporan → Profil

---

# BAGIAN A — Sudah dikirim (Kiriman 1–6)

## Kiriman 1 — Design System + Landing

```
Ubah page Design System dan Landing yang sudah ada ke arah visual baru: modern, playful, Gen Z, seperti aplikasi konsumen masa kini (bento grid, color blocking, judul besar tebal). BUKAN retro/vintage, BUKAN gaya akademik/lembar ujian. Ganti semua font serif Source Serif dan garis tipis gaya dokumen.

1. FONT (sudah terpasang)
- Cek font tersedia yang mengandung "Bricolage", "Fraunces", "Jakarta"; laporkan nama family dan style persisnya. Jika ada varian ukuran optik, pakai varian terbesar untuk teks ≥ 40px. Jangan jatuh ke Inter.
- Judul & angka skor: Bricolage Grotesque ExtraBold. Display 72/72, H1 48/52, H2 32/38, letter-spacing -3%.
- Aksen: Fraunces Italic (bukan versi Soft), maksimal 1–2 kata per judul.
- UI & isi: Plus Jakarta Sans. H3 20/28 SemiBold, Body 16/26, Small 14/22, Caption 13/20. Tidak ada teks di bawah 13px.
- Buat text styles dan terapkan ke SEMUA teks.

2. WARNA
navy #3B5183 (primary), rust #833514 (aksen), butter #F5E283 (highlight/latar saja), cream #FBF8F1 (latar halaman), putih #FFFFFF (kartu), teks #1E2433, muted #5B6275. Status: success #2F6B3A, warning #8A5A00, danger #B3261E.
Color blocking: kartu/bagian besar boleh berlatar navy penuh (teks putih), butter penuh (teks gelap), atau rust penuh (teks putih). Maksimal 2 blok warna penuh per layar.

3. BENTUK & KOMPONEN
- Radius: kartu 28, input 16, tombol & badge pill penuh.
- Layout bento: grid kartu berukuran beda (1×1, 2×1, 1×2), gap 16–20.
- Button: pill, tinggi 52, padding 28, teks 16 SemiBold, tanpa border. Primary navy teks putih; secondary butter teks gelap; ghost teks navy; danger merah + ikon. Hover sedikit lebih gelap.
- Input/dropdown: tinggi 52, radius 16, latar putih, border 1.5px #E3DDD0, fokus ring navy 3px.
- Kartu pilihan: radius 24, latar putih, padding 24; terpilih: latar butter + ring navy 2px + ikon centang.
- Stiker/badge: pill kecil, boleh miring -3° s.d. 3°, untuk penanda seperti "Perkiraan", "+6 dari sesi lalu", "Pertanyaan lanjutan".
- Banner: radius 20, latar muda, ikon + teks 15.
- Chip bukti: radius 16, latar #F6EAE4, teks 15 + meta 13 "menit 02:14 · slide 5".
- Bayangan hanya lembut (0 8px 24px rgba(30,36,51,0.08)) untuk kartu mengambang dan dialog.
- Ikon: Lucide, stroke 2px, rounded.
- Logo: wordmark "AI Penguji" Bricolage ExtraBold 24 warna navy, dengan titik butter kecil setelahnya.

4. NADA TEKS
Santai, menyapa "kamu", seperti kakak tingkat yang suportif. Tanpa emoji di UI, tanpa slang berlebihan.

5. ATURAN
- Layar presentasi & tanya jawab: mode fokus, tanpa color blocking dan stiker dekoratif.
- DILARANG: gaya retro/vintage, tekstur grain, bayangan keras/offset, gradien, glassmorphism, glow/neon, ikon sparkle/robot untuk AI, ilustrasi orang generik, grafik/testimoni palsu, kartu di dalam kartu.
- Kontras minimal WCAG AA; status selalu ikon + teks.
- Isi: unggah hanya PDF; stepper "Tema · Penguji · Deck · Detail acara"; hapus "Mode santai/standar/ketat" dan checkbox email. Jangan menambah fitur atau teks di luar prompt.

6. LANDING (desktop 1440 dan mobile 390), susun ulang:
- Header: logo kiri; kanan link "Masuk" + tombol primary kecil "Mulai latihan".
- Hero: judul "Latihan sidang sebelum yang beneran." ("beneran" Fraunces Italic warna rust). Subjudul: "Presentasiin deck-mu pakai suara, terus jawab pertanyaan dari penguji AI: dosen, juri lomba, profesional, atau teman sebaya." Tombol "Mulai latihan" + "Coba akun demo".
- Bento di samping/bawah hero, 4 kartu: (a) kartu besar navy: angka "72" besar putih + stiker butter "+6 dari sesi lalu"; (b) kartu butter: "182 kata/menit" + meta "menit 02:10"; (c) kartu putih: kutipan "kayaknya sih sekitar segitu…" + chip "Jawaban #2 belum pakai data"; (d) kartu putih: "4 penguji, 4 gaya bertanya".
- "Cara kerjanya": 3 kartu berjajar dengan nomor besar 01, 02, 03: "Upload deck & pilih penguji" · "Presentasi, lalu jawab pertanyaan lisan" · "Baca laporan: skor, bukti, saran".
- "Pilih pengujimu": 4 kartu role (nama, fokus, contoh pertanyaan dalam tanda kutip): Dosen penguji "Mengapa Saudara memilih uji-t, bukan ANOVA?" · Juri lomba "Apa bedanya karya ini dengan yang sudah ada?" · Profesional "Berapa biaya menjalankan ini di satu kampus?" · Teman sebaya "Bisa kasih contoh sederhananya?"
- "Yang diukur": blok navy penuh, dua kolom: "Dihitung pasti oleh sistem" (kecepatan bicara, kata penambal, jeda, ketepatan waktu, kepadatan slide, seberapa banyak baca slide) dan "Dinilai AI, selalu dengan bukti" (ketepatan jawaban, penguasaan konsep, jawaban berbasis data, struktur jawaban, bahasa & sikap).
- Footer: Kebijakan privasi · Syarat layanan · Kontak · "Mendukung SDG 4: Pendidikan Berkualitas".

Setelah selesai, laporkan: font yang dipakai, teks yang masih Inter atau di bawah 13px, elemen bertumpuk, kontras yang gagal AA.
```

## Kiriman 2 — Masuk, persetujuan, halaman pendukung

```
Pakai design system AI Penguji. Kerjakan berurutan, satu page Figma per bagian. Di akhir, sebutkan layar/varian yang belum dibuat.

=== BAGIAN A: Masuk & Persetujuan (desktop 1440) ===
Layout terbagi: kiri blok navy penuh berisi judul besar putih "Satu langkah lagi sebelum disidang." dan 4 chip butter: Dosen · Juri · Profesional · Teman sebaya. Kanan latar cream, form lebar 420.
1) Masuk: H1 "Masuk dulu, yuk." Teks "Kami kirim link ke email kamu, nggak perlu kata sandi." Input Email, kotak placeholder CAPTCHA, tombol primary lebar penuh "Kirim link masuk", link "Pakai akun demo". Varian terkirim: H1 "Cek email kamu." Teks "Link masuk udah dikirim ke rina@kampus.ac.id. Berlaku 1 jam." Link "Kirim ulang".
2) Persetujuan: H1 "Sebelum mulai". 3 kartu kecil (ikon + teks): "Deck — dibaca buat bikin pertanyaan. File PDF nggak disimpan di server." · "Rekaman suara — diubah jadi teks, lalu dihapus." · "Transkrip & skor — disimpan sampai kamu hapus." Checkbox: "Saya berusia 18 tahun atau lebih." dan "Saya setuju deck dan rekaman suara saya diproses layanan AI pihak ketiga untuk penilaian." Link "Baca kebijakan privasi". Tombol "Lanjut" (varian nonaktif dan aktif).

=== BAGIAN B: Halaman pendukung ===
1) 404 desktop: angka "404" Bricolage sangat besar warna butter, judul "Halamannya nggak ketemu.", tombol "Balik ke dashboard".
2) 500 desktop: judul "Ada yang error di sisi kami.", teks "Coba muat ulang. Data latihanmu aman.", tombol "Muat ulang".
3) Mobile 390 saat membuka presentasi: judul "Presentasi lebih enak di laptop.", teks "Buka AI Penguji di laptop pakai Chrome atau Edge. Di HP kamu tetap bisa baca laporan.", tombol "Lihat riwayat".
4) Strip mode demo di atas header, latar butter: "Mode demo untuk juri · 30 sesi per hari · pakai deck contoh."
```

## Kiriman 3 — Dashboard, riwayat, profil

> Diganti oleh Prompt 14.

```
Pakai design system AI Penguji. Kerjakan berurutan, satu page Figma per bagian, semua desktop 1440 dengan header aplikasi. Di akhir, sebutkan layar/varian yang belum dibuat.

=== BAGIAN A: Dashboard ===
H1 "Halo, Rina. Siap latihan lagi?" + tombol primary besar "Mulai latihan".
Jika ada sesi belum selesai: banner butter di atas bento "Sesi 24 Nov belum selesai (tanya jawab 2 dari 4)." + tombol "Lanjutkan".
Bento:
- Kartu besar navy (2×1): "Skor terakhir", angka "72" besar putih, stiker butter "+6 dari sesi lalu", teks kecil "Juri lomba · Teknik · 24 Nov".
- Kartu butter (1×1): "Kuota hari ini" + "2/3".
- Kartu putih (1×2): "Paling perlu dilatih": "Kecepatan bicara · 58" dan "Jawaban berbasis data · 50", masing-masing dengan bar pill.
- Kartu putih (2×1): "Perkembangan", grafik garis 5 sesi dengan titik berlabel angka.
"Sesi terakhir": 3 kartu baris (tanggal, tema, penguji, skor, badge status).
Varian kosong: bento diganti satu kartu besar butter: judul "Belum ada sesi." teks "Sesi pertama cuma sekitar 15 menit: upload deck, presentasi, lalu tanya jawab." tombol "Mulai latihan".
Varian kuota habis: tombol nonaktif + teks "Kuota hari ini habis. Bisa latihan lagi mulai 14.20."

=== BAGIAN B: Riwayat ===
H1 "Riwayat latihan". Filter pill: Semua · Selesai · Belum selesai. Daftar kartu baris: tanggal, tema, penguji, acara, skor besar, badge status, tombol "Lihat laporan" atau "Lanjutkan". Varian kosong.

=== BAGIAN C: Profil ===
Bento: kartu putih "Profil" (Nama tampilan, Institusi, Program studi, tombol Simpan); kartu besar "Perkembangan" (dropdown aspek, grafik garis berlabel, link "Lihat sebagai tabel"); di bawahnya kartu terpisah ber-border merah tipis "Hapus akun": "Menghapus akun, semua sesi, transkrip, dan skor. Nggak bisa dibatalkan." + tombol danger "Hapus akun".
Dialog: judul "Hapus akun?", input "Ketik HAPUS untuk konfirmasi", tombol danger nonaktif sampai cocok, link "Batal".
```

## Kiriman 4 — Form latihan + hasil cek deck

> Diganti oleh Prompt 16 dan 17.

```
Pakai design system AI Penguji. Kerjakan berurutan, satu page Figma per bagian, desktop 1440 dengan header aplikasi. Di akhir, sebutkan layar/varian yang belum dibuat.

=== BAGIAN A: Form latihan (satu frame per langkah) ===
Stepper pill di atas: Tema · Penguji · Deck · Detail acara. Kiri isi lebar 680; kanan kartu butter "Ringkasan" (Tema: Teknik, Penguji: Juri lomba, …) yang terisi seiring langkah. Tombol "Kembali" (ghost) dan "Lanjut" (primary) di bawah.
1) H1 "Bidangmu apa?": grid 3×2 kartu pilihan: Pendidikan, Sosial, Ekonomi, Teknik, Kesehatan (stiker "beta"), Lainnya; tiap kartu nama + 1 baris keterangan.
2) H1 "Mau diuji siapa?": grid 2×2 kartu role (nama, fokus, contoh pertanyaan dalam tanda kutip); satu dalam keadaan terpilih.
3) H1 "Upload deck-mu": area unggah besar radius 28 bergaris putus-putus "Tarik PDF ke sini atau pilih file · maks. 20 MB, 40 slide". Banner butter: "Jangan upload materi rahasia atau yang belum boleh dibagikan ya." Varian dipilih: nama file, "12 slide", link "Ganti". Varian ditolak: "PowerPoint belum bisa. Ekspor ke PDF dulu: File → Export → PDF."
4) H1 "Detail acaranya": dropdown jenis acara (Sidang akhir, Seminar proposal, Lomba, Presentasi kelas, Lainnya), input durasi (menit), textarea "Rubrik khusus dari panitia atau dosen (opsional)". Tombol primary "Periksa deck".

=== BAGIAN B: Hasil cek deck ===
H1 "Deck kamu siap diuji." + badge "Sesuai" + alasan 2 kalimat.
Bento:
- Kartu besar putih (2×2): daftar slide per baris (no, judul, jumlah kata, huruf terkecil, chip catatan seperti "Terlalu padat · 96 kata", "Huruf 11pt"); baris bermasalah berlatar #F6EAE4.
- Kartu navy: "Alur", checklist teks putih: Masalah di awal ✓ · Tujuan jelas ✓ · Metode sebelum hasil ✓ · Ada data/bukti ✗ (slide 6) · Ada kesimpulan ✓.
- Kartu butter: "Istilah yang perlu dicek": istilah · slide · saran.
Tombol primary "Lanjut ke cek suara" + link "Ganti deck".
Varian tidak sesuai: H1 "Hmm, deck ini kurang nyambung sama penguji pilihanmu." badge "Tidak sesuai", teks "Isi deck kurang sesuai dengan tema Teknik untuk Juri lomba. Pertanyaannya mungkin kurang tepat." tombol "Ganti deck" + link "Tetap lanjut".
Varian memeriksa: daftar langkah "Membaca 12 slide ✓ · Menghitung kepadatan teks ✓ · Mengecek kesesuaian tema…".
```

## Kiriman 5 — Cek suara + presentasi

```
Pakai design system AI Penguji. Kerjakan berurutan, satu page Figma per bagian, desktop 1440. MODE FOKUS: tanpa menu header (hanya logo kiri atas dan link "Akhiri sesi" kanan atas), tanpa color blocking dan stiker dekoratif. Di akhir, sebutkan layar/varian yang belum dibuat.

=== BAGIAN A: Cek suara (latar cream) ===
Kartu putih tengah lebar 600: H1 "Cek suara dulu." Teks "Coba bilang: 'Selamat pagi, saya siap presentasi.'" Meter level suara pill lebar dengan 3 zona berlabel (Pelan · Pas · Terlalu keras). Tombol ghost "Uji lagi", primary "Mulai presentasi". Teks kecil "7 menit · Juri lomba · 12 slide".
Varian: terlalu pelan (banner "Suaramu terlalu pelan. Dekatkan mic atau pakai headset."); izin ditolak (H1 "Mic belum diizinkan." teks "Klik ikon gembok di samping alamat situs, izinkan mikrofon, lalu muat ulang."); browser tidak didukung (H1 "Browser ini belum bisa merekam." teks "Pakai Chrome atau Edge terbaru di laptop.").

=== BAGIAN B: Presentasi (latar gelap #1E2433) ===
Slide 16:9 sebesar mungkin di tengah (placeholder slide putih). Atas: pill "Slide 3 / 12" kiri; kanan pill merah "Merekam" dengan titik + timer "04:12 / 07:00". Bawah: kapsul kontrol mengambang (latar #2A3142, radius penuh): "← Sebelumnya", meter suara mini, "Berikutnya →", tombol "Selesai presentasi". Teks kecil "Tombol ← → di keyboard juga bisa." Garis progres waktu tipis di paling bawah.
Varian: sisa 1 menit (timer warning + "Sisa 1 menit"); lewat waktu (timer danger "+00:45").
```

## Kiriman 6 — Analisis + tanya jawab

> Analisis diganti Prompt 8; tanya jawab diperdetail di Prompt 9.

```
Pakai design system AI Penguji. Kerjakan berurutan, satu page Figma per bagian, desktop 1440. MODE FOKUS, latar cream, tanpa stiker dekoratif. Di akhir, sebutkan layar/varian yang belum dibuat.

=== BAGIAN A: Analisis ===
Kartu putih tengah lebar 600: H1 "Penguji lagi baca presentasimu…" Daftar langkah: Upload rekaman ✓ · Ubah suara jadi teks ✓ · Hitung kecepatan bicara & jeda… · Siapkan pertanyaan. Saat angka siap, dua kartu kecil berdampingan: "6:48 dari 7:00" dan "142 kata/menit". Tombol primary "Mulai tanya jawab" (nonaktif sampai selesai). Teks kecil "Biasanya kurang dari 20 detik."
Varian gagal: H1 "Analisisnya kepotong." teks "Rekamanmu aman. Coba lagi beberapa menit lagi." tombol "Coba lagi".

=== BAGIAN B: Tanya jawab ===
Atas: chip "Penguji: Juri lomba" kiri; kanan "Pertanyaan 2 dari 4" dengan 4 segmen pill (2 terisi navy).
Tengah lebar 760: pertanyaan besar Bricolage Bold 36/44 "Bagaimana Anda memvalidasi angka 45% pada slide 5?" Di bawahnya chip "Merujuk slide 5" dan tombol ghost "Ulangi suara".
Bawah: tombol bulat navy 88px dengan ikon mic + label "Mulai jawab".
Varian:
1) Menjawab: tombol jadi merah dengan ikon stop + label "Selesai jawab", timer "00:38", gelombang level suara kecil.
2) Penguji mikir: pertanyaan memudar, teks "Penguji lagi mikir…" dengan tiga titik.
3) Pertanyaan lanjutan: stiker rust "Pertanyaan lanjutan" di atas pertanyaan "Data 45% itu dari berapa responden?"
4) Selesai: H1 "Tanya jawab selesai." daftar langkah "Menilai 4 jawaban ✓ · Menghitung skor… · Menulis saran".
```

---

# BAGIAN B — Lanjutan (Prompt 7–20)

## Prompt 7 — Presentasi

```
Pakai design system AI Penguji. Buat frame "Presentasi" (desktop 1440 × 900) di page "Sesi Latihan". Jika frame ini sudah ada, timpa isinya.

Mode fokus: tanpa menu header, tanpa stiker dan color blocking.
- Latar seluruh layar gelap #1E2433 agar slide menonjol.
- Kiri atas: logo "AI Penguji" versi putih. Kanan atas: link putih "Akhiri sesi".
- Bar atas (di bawah logo): kiri pill gelap "Slide 3 / 12"; kanan pill merah berisi titik putih + teks "Merekam", lalu timer "04:12 / 07:00" (Plus Jakarta Sans SemiBold 16, putih).
- Tengah: area slide 16:9 sebesar mungkin (lebar ±1100), placeholder slide putih berisi judul "Hasil Uji Coba" dan 3 poin singkat.
- Bawah: kapsul kontrol mengambang, latar #2A3142, radius penuh, padding 12: tombol ghost putih "← Sebelumnya", meter level suara mini (5 batang), tombol ghost putih "Berikutnya →", pemisah tipis, tombol putih "Selesai presentasi".
- Di bawah kapsul: teks 13 abu terang "Tombol ← → di keyboard juga bisa."
- Paling bawah layar: garis progres waktu tipis (navy terang) sepanjang 60% lebar.

Varian (frame terpisah):
1. Sisa 1 menit: timer berwarna warning + pill kecil "Sisa 1 menit".
2. Lewat waktu: timer danger "+00:45" + pill "Melewati waktu".
3. Dialog "Akhiri sesi?": "Presentasi belum selesai. Kalau diakhiri sekarang, sesi ini nggak dinilai." Tombol "Lanjut presentasi" (primary) dan "Akhiri sesi" (danger).
```

## Prompt 8 — Transisi ke tanya jawab

```
Pakai design system AI Penguji. Buat frame "Transisi ke Tanya Jawab" (desktop 1440 × 900) di page "Sesi Latihan". Jika ada frame "Analisis", hapus dan ganti dengan frame ini.

Mode fokus: hanya logo kiri atas dan link "Akhiri sesi" kanan atas, latar cream, tanpa stiker.
- Tengah, kartu putih lebar 600, radius 28, padding 48:
  - Ikon centang dalam lingkaran navy-subtle.
  - H1 "Presentasi selesai."
  - Body: "Penguji udah siap bertanya. Jawab pakai suara, ya."
  - Baris info kecil (chip): "4 pertanyaan · Juri lomba".
  - Tombol primary lebar penuh "Mulai tanya jawab".
  - Caption muted: "Rekaman presentasimu sedang dianalisis. Hasilnya ada di laporan."
- Jangan tampilkan angka durasi atau kata/menit di layar ini.

Varian:
1. Menyiapkan (beberapa detik): tombol dalam keadaan loading, teks tombol "Menyiapkan pertanyaan…".
2. Gagal: ikon peringatan, H1 "Analisisnya kepotong.", Body "Rekamanmu aman. Coba lagi beberapa menit lagi.", tombol primary "Coba lagi", link "Kembali ke profil".
```

## Prompt 9 — Tanya jawab

```
Pakai design system AI Penguji. Buat frame "Tanya Jawab" (desktop 1440 × 900) di page "Sesi Latihan". Jika sudah ada, timpa isinya.

Mode fokus: logo kiri atas, link "Akhiri sesi" kanan atas, latar cream, tanpa stiker dekoratif dan color blocking.
- Bar atas: kiri chip "Penguji: Juri lomba"; kanan teks "Pertanyaan 2 dari 4" + 4 segmen pill (2 terisi navy, 2 abu).
- Tengah, kolom lebar 760:
  - Pertanyaan ditulis besar, Bricolage Grotesque Bold 36/44, warna teks: "Bagaimana Anda memvalidasi angka 45% pada slide 5?"
  - Di bawahnya: chip "Merujuk slide 5" + tombol ghost dengan ikon speaker "Ulangi suara".
- Bawah tengah: tombol bulat navy 88px dengan ikon mikrofon putih, label di bawahnya "Mulai jawab". Caption muted: "Tarik napas dulu juga boleh."

Varian (frame terpisah):
1. Menjawab: tombol bulat jadi merah dengan ikon stop, label "Selesai jawab"; di atasnya indikator rekam + timer "00:38" dan gelombang level suara kecil.
2. Penguji mikir: teks pertanyaan memudar (opacity 40%), di tengah teks "Penguji lagi mikir…" dengan animasi tiga titik; tombol nonaktif.
3. Pertanyaan lanjutan: stiker rust "Pertanyaan lanjutan" di atas pertanyaan; pertanyaan "Data 45% itu dari berapa responden?"; segmen progres tetap "2 dari 4".
4. Selesai: H1 "Tanya jawab selesai." + daftar langkah "Menilai 4 jawaban ✓ · Menghitung skor… · Menulis saran"; tombol primary "Lihat laporan" dalam keadaan loading.
5. Mic bermasalah: banner peringatan "Suaramu nggak kedengeran. Cek mikrofon, lalu jawab lagi." + tombol "Jawab ulang".
```

## Prompt 10 — Komponen visualisasi data

```
Di page "Design System" AI Penguji, tambahkan bagian baru "Visualisasi Data" berisi komponen berikut (auto layout, dengan varian). Jangan ubah komponen lain.

Aturan umum (tulis juga sebagai catatan di page):
- Data utama navy #3B5183; masalah/penanda rust #833514; rentang ideal butter #F5E283; pembanding abu #C9C2B3.
- Label & angka sumbu: Plus Jakarta Sans 13 muted; garis bantu 1px #E3DDD0.
- Setiap grafik punya 1 kalimat kesimpulan di atasnya dan link "Lihat sebagai tabel" di bawahnya.
- Label langsung di data, tanpa legenda terpisah jika memungkinkan.
- Masalah ditandai bentuk/ikon juga, bukan hanya warna.
- DILARANG: radar/spider, donut/pie, gauge/speedometer, 3D, gradien, area terisi, grafik tanpa angka, emoji.

Komponen:
1. Bar rentang: track abu muda tinggi 8 radius penuh; pita ideal butter dengan label "ideal 110–150"; penanda nilai berupa lingkaran 16px (navy jika di dalam rentang, rust dengan ikon ! jika di luar) + angka di atasnya; angka skala di kedua ujung. Varian: di dalam rentang, di atas rentang, di bawah rentang.
2. Bar bobot: satu bar horizontal tinggi 40 radius 12 dibagi segmen selebar bobot (contoh 20% · 30% · 50%); tiap segmen terisi navy sesuai skor (sisanya navy-subtle); label di bawah tiap segmen "Deck 78 × 20%".
3. Titik checklist: deret titik ● (navy, terisi) dan ○ (garis rust dengan ✗ kecil) + pecahan "3/4".
4. Chip delta: "▲ +6" warna success dan "▼ −3" warna danger, dengan ikon panah.
5. Grafik garis: garis navy 2px, titik 8px berlabel angka, sumbu x tanggal, sumbu y 0–100 dengan 3 garis bantu, tanpa area terisi.
6. Penanda timeline: lingkaran rust 24px berisi nomor putih (① ② ③), dengan popover kartu putih berisi kutipan + "menit 03:58 · slide 5".
7. Blok slide timeline: kotak radius 8, tinggi 32, nomor slide di tengah; varian normal (navy-subtle), dibacakan (arsiran garis diagonal rust + label), terlalu cepat (border rust + ikon !).
8. Sel matriks: ● ya, ○✗ tidak, – tidak dinilai.
```

## Prompt 11 — Laporan bagian atas (ringkasan + timeline)

```
Pakai design system AI Penguji termasuk komponen Visualisasi Data. Buat frame "Laporan" (desktop 1440, tinggi bebas) di page "Laporan". Jika sudah ada, timpa. Prompt ini hanya untuk bagian ATAS laporan; sisakan ruang di bawahnya untuk bagian berikutnya.

1. Header aplikasi (menu: Profil · Latihan baru · Keluar).

2. Baris judul: caption "24 Nov 2026 · Teknik · Juri lomba · Lomba · 7 menit"; H1 "Laporan latihanmu".

3. Bento ringkasan (grid 3 kolom, gap 20):
- Kartu besar navy (2 kolom × 2 baris): label putih "Skor total", angka "72" Bricolage ExtraBold 160 putih, "dari 100" di sampingnya, stiker butter miring "+6 dari sesi lalu".
- Kartu putih (1 kolom): "Deck" 78, "Penyampaian" 64, "Tanya jawab" 74, masing-masing angka besar + chip delta (▲ +4, ▲ +2, ▲ +10).
- Kartu putih (1 kolom): "Catatan penguji" dengan Fraunces Italic 22: "Pembukaanmu jelas dan jawabanmu soal metode kuat. Yang paling perlu dilatih: tempo bicara dan menyebut data saat ditanya."
- Kartu putih lebar penuh: judul "Kenapa 72?", kalimat kesimpulan "Buat juri lomba, tanya jawab paling menentukan.", lalu komponen bar bobot: Deck 20% (78) · Penyampaian 30% (64) · Tanya jawab 50% (74), dengan label "Deck 78 × 20% = 15,6", "Penyampaian 64 × 30% = 19,2", "Tanya jawab 74 × 50% = 37,0".

4. Bagian "Jalannya presentasi" (kartu putih lebar penuh, radius 28, padding 32):
- H2 "Jalannya presentasi"; kalimat kesimpulan "Kamu paling ngebut di slide 4 dan membacakan slide 6."
- Sumbu waktu 0:00–7:00 dengan tick tiap menit; garis putus-putus "target 7:00"; penanda kecil "selesai 6:48".
- Baris blok slide 1–12 dengan lebar sesuai durasi (slide 4 dan 6 lebih lebar; slide 10 sangat sempit = 4 detik, varian "terlalu cepat"; slide 6 varian "dibacakan 93%").
- Di atas blok: grafik garis kecepatan bicara (kata/menit) navy dengan pita ideal butter 110–150; puncak 182 di 02:10–03:40 keluar dari pita, diberi label "182".
- Tick rust kecil untuk kata penambal sepanjang timeline, rapat di sekitar 03:12; dua celah bergaris tipis untuk jeda panjang di 01:20 dan 05:40.
- Penanda bernomor: ① di 02:10 "Ngebut 182 kata/menit"; ② di 03:58 "45% diucapkan 54%"; ③ di slide 10 "Terlalu cepat, 4 detik". Penanda ② dalam keadaan terbuka: popover "Kamu bilang: '…sekitar lima puluh empat persen responden…' · menit 03:58 · slide 5 tertulis 45%".
- Di bawah timeline: label langsung kecil untuk tiap lapisan (Kecepatan bicara · Kata penambal · Jeda panjang · Slide) dan link "Lihat sebagai tabel".
```

## Prompt 12 — Laporan bagian bawah (rincian aspek, matriks, saran)

```
Pakai design system AI Penguji termasuk komponen Visualisasi Data. Lanjutkan frame "Laporan" (desktop 1440) di page "Laporan", tepat di bawah bagian "Jalannya presentasi". Jangan ubah bagian atas.

1. H2 "Rincian aspek". Tiga kelompok dengan H3: Deck, Penyampaian, Tanya jawab. Tiap aspek = kartu baris putih (radius 20, padding 20): kiri nama aspek + kalimat hasil; tengah visual (bar rentang atau titik checklist); kanan skor besar + chip delta; bawah chip bukti. Data:

DECK
- Kepadatan teks · 70 · ▲ +5 · bar rentang "maks 96 kata/slide · ideal ≤ 40" · "3 slide terlalu padat." · chip "slide 4, 6, 9"
- Keterbacaan visual · 85 · ▲ +2 · bar rentang "huruf terkecil 11pt · ideal ≥ 18pt" · "Huruf di slide 9 kekecilan." · chip "slide 9"
- Alur logis · 80 · – · titik ●●●●○ 4/5 · "Data baru muncul di slide 6." · chip "slide 6"
- Kesesuaian istilah · 75 · ▲ +5 · "2 istilah kurang tepat untuk bidang Teknik." · chip "'akurasi tinggi' · slide 7"

PENYAMPAIAN
- Kecepatan bicara · 58 · ▼ −4 · bar rentang "182 kata/menit · ideal 110–150" · "Tempo naik di tengah presentasi." · chip "menit 02:10–03:40 · slide 4"
- Kata penambal · 66 · ▲ +6 · bar rentang "7 per menit · ideal ≤ 3" · "Paling sering 'eee' dan 'kayak'." · chip "menit 03:12"
- Jeda & artikulasi · 70 · stiker "Perkiraan" · "Diukur tidak langsung, pakai sebagai petunjuk."
- Ketergantungan pada slide · 62 · ▲ +8 · bar rentang "kemiripan 93% · ideal ≤ 60%" · "Slide 6 dibacakan hampir kata per kata." · chip "slide 6"
- Manajemen waktu · 88 · ▲ +3 · bar rentang "6:48 dari 7:00 · ideal ±10%" · "Slide 10 cuma 4 detik." · chip "slide 10"
- Bahasa & sikap · 80 · – · "Beberapa kata tidak baku." · chip "'nggak' · menit 05:02"
- Cakupan materi · 60 · ▼ −5 · "Angka di slide 5 tertulis 45%, diucapkan 54%." · chip "menit 03:58 · slide 5"

TANYA JAWAB
- Ketepatan & relevansi · 82 · ▲ +12 · titik ●●●○ 3/4 · "3 dari 4 jawaban langsung ke inti."
- Penguasaan konsep · 75 · ▲ +5 · titik ●●●○ 3/4 · "1 jawaban terdengar menebak." · chip "jawaban #3"
- Jawaban berbasis data · 50 · ▲ +10 · titik ●●○○ 2/4 · "2 jawaban belum nyebut data." · chip "'kayaknya sih sekitar segitu…' · jawaban #2"
- Struktur jawaban · 70 · ▲ +6 · titik ●●●○ 3/4 · "Jawaban #2 muter dulu sebelum ke inti." · chip "jawaban #2"
- Ketenangan & kesiapan · 72 · ▲ +4 · bar rentang "diam 6 dtk sebelum jawaban #3 · biasanya 2 dtk" · chip "jawaban #3"

2. H2 "Tanya jawab per giliran" (kartu putih lebar penuh). Kalimat kesimpulan "Jawaban #2 paling perlu diperbaiki."
Matriks: baris #1, #2, #2a (stiker kecil "Lanjutan"), #3, #4. Kolom: Inti · Topik · Konsisten · Data · Struktur · Tidak menebak · Diam sebelum jawab (bar mini dengan garis pembanding "biasanya 2 dtk"). Isi sel:
#1 ● ● ● ● ● ● · 2 dtk
#2 ○✗ ● ● ○✗ ○✗ ● · 3 dtk
#2a ● ● ● ○✗ ● ● · 2 dtk
#3 ● ● ○✗ ● ● ○✗ · 6 dtk (melewati garis pembanding, warna rust)
#4 ● ● ● ● ● ● · 1 dtk
Baris #2 dalam keadaan terbuka: pertanyaan "Apa dampak aplikasi ini bagi pengguna?", kutipan jawaban "Ya… kayaknya sih sekitar segitu, banyak yang terbantu, terus juga…", lalu kartu butter "Coba susun begini:" berisi "Inti: 68% pengguna uji coba lebih cepat menyelesaikan tugas. Alasan: … Bukti: hasil uji di slide 8."
Link "Lihat sebagai tabel".

3. H2 "Buat latihan berikutnya": 3 kartu bernomor besar (01, 02, 03):
01 "Pelankan tempo di bagian hasil. Coba jeda satu napas tiap pindah slide." · chip "Lihat ① di timeline"
02 "Jangan bacakan slide 6. Ringkas jadi 3 kata kunci, lalu jelaskan dengan kalimatmu." · chip "slide 6"
03 "Saat ditanya dampak, mulai dari angka di slide 8." · chip "Lihat jawaban #2"

4. H2 "Transkrip": dua accordion, "Presentasi" (paragraf dengan cap waktu di kiri, kata penambal digarisbawahi rust) dan "Tanya jawab" (pertanyaan tebal + jawaban per giliran). Tampilkan accordion Presentasi terbuka dengan 3 paragraf contoh.

5. Baris privasi dengan ikon gembok: "Rekaman suaramu sudah dihapus. Skor tersimpan di profil." Caption muted: "Laporan ini alat latihan. AI bisa keliru dan nggak menggantikan penilaian dosen atau juri."

6. Baris tombol: primary "Latihan lagi", secondary "Lihat di profil", link danger dengan ikon tempat sampah "Hapus sesi ini" + dialog konfirmasi "Hapus sesi ini?" (tombol danger "Hapus", link "Batal").
```

## Prompt 13 — Laporan versi mobile

```
Pakai design system AI Penguji termasuk komponen Visualisasi Data. Buat frame "Laporan / Mobile 390" di page "Laporan", berisi isi yang sama dengan frame Laporan desktop, disusun untuk layar 390:
- Header mobile: logo + ikon menu.
- Ringkasan: kartu navy skor 72 lebar penuh; tiga skor kategori berjajar dalam satu kartu; "Catatan penguji"; "Kenapa 72?" dengan bar bobot (label di bawah bar ditumpuk).
- Timeline: tampilkan sebagai area yang bisa digeser horizontal (beri isyarat geser "Geser →"), lalu penanda ① ② ③ ditampilkan sebagai daftar kartu di bawahnya.
- Rincian aspek: tiap kelompok (Deck, Penyampaian, Tanya jawab) jadi accordion; tampilkan Penyampaian terbuka. Kartu aspek satu kolom: nama + skor di atas, visual di tengah, chip bukti di bawah.
- Matriks tanya jawab: diganti kartu per giliran (#1, #2, #2a, #3, #4), tiap kartu berisi 6 titik kriteria berlabel singkat dan lama diam; kartu #2 terbuka dengan contoh "Coba susun begini".
- Saran, transkrip, privasi, dan tombol (tombol lebar penuh, ditumpuk).
Tidak ada teks di bawah 13px, tidak ada yang terpotong.
```

## Prompt 14 — Profil (halaman utama)

```
Pakai design system AI Penguji termasuk komponen Visualisasi Data. Buat frame "Profil" (desktop 1440) di page "Profil". Profil adalah halaman pertama setelah masuk. Jika ada page/frame "Dashboard" dan "Riwayat", hapus keduanya; isinya pindah ke sini. Jika frame "Profil" sudah ada, timpa.

1. Header aplikasi (menu: Profil · Latihan baru · Keluar; "Profil" aktif).

2. Baris atas (2 kolom):
- Kiri: H1 "Halo, Rina." + kartu putih data diri: nama "Rina Aprilia", institusi "Universitas Negeri Jakarta", program studi "Teknik Informatika", link "Ubah".
- Kanan: tombol primary besar "Mulai latihan" + kartu butter "Kuota hari ini" dengan angka besar "2/3".

3. Banner butter (jika ada sesi belum selesai): ikon jam, "Sesi 24 Nov belum selesai (tanya jawab 2 dari 4)." + tombol secondary "Lanjutkan".

4. H2 "Statistik" — bento grid 3 kolom:
- Kartu navy (1 kolom): "Skor terakhir", angka "72" putih besar, stiker butter "+6 dari sesi lalu", caption putih "Juri lomba · Teknik · 24 Nov".
- Kartu putih besar (2 kolom): "Perkembangan per aspek". Dropdown pilih aspek (terpilih: "Kecepatan bicara"). Kalimat kesimpulan "Naik 12 poin dalam 5 sesi terakhir." Grafik garis 5 sesi (tanggal 4, 10, 15, 20, 24 Nov; skor 46, 50, 55, 62, 58), titik berlabel angka. Link "Lihat sebagai tabel".
- Kartu putih lebar penuh: "Paling perlu dilatih" — 3 baris: "Jawaban berbasis data · 50", "Kecepatan bicara · 58", "Cakupan materi · 60", masing-masing dengan bar pendek dan link "Lihat laporan terakhir".

5. H2 "Riwayat sesi": filter pill Semua · Selesai · Belum selesai (Semua aktif). Daftar kartu baris (5 contoh): tanggal, tema, penguji, jenis acara, skor besar (atau "–"), badge status (Selesai / Belum selesai), tombol "Lihat laporan" atau "Lanjutkan".

6. Paling bawah, kartu putih ber-border danger tipis: H3 "Hapus akun", teks "Menghapus akun, semua sesi, transkrip, dan skor. Nggak bisa dibatalkan.", tombol danger "Hapus akun".

Varian (frame terpisah):
1. Kosong (pengguna baru): data diri tetap tampil; Statistik dan Riwayat diganti satu kartu butter besar: H2 "Belum ada sesi." Body "Sesi pertama cuma sekitar 15 menit: upload deck, presentasi, lalu tanya jawab." Tombol primary "Mulai latihan".
2. Kuota habis: tombol "Mulai latihan" nonaktif, di bawahnya teks "Kuota hari ini habis. Bisa latihan lagi mulai 14.20."
3. Ubah data diri: kartu data diri berubah jadi form (Nama tampilan, Institusi, Program studi) + tombol "Simpan" dan link "Batal".
4. Dialog hapus akun: judul "Hapus akun?", teks peringatan, input "Ketik HAPUS untuk konfirmasi", tombol danger "Hapus akun" (nonaktif sampai teks cocok), link "Batal".
```

## Prompt 15 — Kenalan dulu + header

```
Pakai design system AI Penguji. Dua tugas:

1. Di page "Masuk & Persetujuan", buat frame baru "Kenalan dulu" (desktop 1440) yang muncul setelah frame Persetujuan. Pakai layout terbagi yang sama dengan layar Masuk/Persetujuan: kiri blok navy penuh dengan judul besar putih "Satu langkah lagi sebelum disidang." + 4 chip butter (Dosen · Juri · Profesional · Teman sebaya); kanan latar cream, form lebar 420:
- Indikator kecil "Langkah 3 dari 3".
- H1 "Kenalan dulu."
- Body "Biar laporanmu lebih personal."
- Input "Nama tampilan" (wajib), "Institusi" (opsional), "Program studi" (opsional), dengan label "(opsional)" di yang tidak wajib.
- Tombol primary lebar penuh "Simpan & lanjut".
Varian: error nama kosong ("Isi nama tampilan dulu, ya.").
Tambahkan juga indikator "Langkah 1 dari 3" di frame Masuk dan "Langkah 2 dari 3" di frame Persetujuan.

2. Perbarui komponen header aplikasi di Design System: menu jadi "Profil · Latihan baru · Keluar" (hapus Dashboard dan Riwayat). Pastikan semua frame yang memakai header ikut berubah.
```

## Prompt 16 — Latihan baru (form satu halaman)

```
Pakai design system AI Penguji. Buat frame "Latihan baru" (desktop 1440) di page "Latihan Baru". Hapus frame wizard lama (4 langkah terpisah) jika ada. Form ini harus pendek, diisi berurutan, dan Tema serta Penguji memakai dropdown.

1. Header aplikasi ("Latihan baru" aktif).
2. H1 "Siapin latihanmu." Body "Isi berurutan, cuma 4 bagian."
3. Layout 2 kolom:
- Kiri (lebar 720): 4 bagian bertumpuk, masing-masing kartu putih radius 28 dengan nomor besar Bricolage (01–04) di kiri judul. Bagian yang belum bisa diisi tampil redup (opacity 50%) dengan ikon gembok.
  01 "Tema" — dropdown "Pilih tema": Pendidikan, Sosial, Ekonomi, Teknik, Kesehatan (stiker "beta"), Lainnya; tiap opsi dengan satu baris keterangan (mis. Teknik: "Informatika, sipil, elektro, mesin, industri").
  02 "Penguji" — dropdown "Pilih penguji": Dosen penguji ("Menguji metode dan dasar teori"), Juri lomba ("Inovasi, dampak, bukti"), Profesional ("Penerapan nyata, biaya, risiko"), Teman sebaya ("Kejelasan untuk orang awam"). Setelah dipilih, muncul chip contoh pertanyaan, mis. Juri lomba: "Apa bedanya karya ini dengan yang sudah ada?"
  03 "Deck" — area unggah radius 28 bergaris putus-putus: ikon unggah, "Tarik PDF ke sini atau pilih file", caption "Maks. 20 MB, 40 slide". Di bawahnya banner butter "Jangan upload materi rahasia atau yang belum boleh dibagikan ya."
  04 "Detail acara" — dropdown jenis acara (Sidang akhir, Seminar proposal, Lomba, Presentasi kelas, Lainnya), input "Durasi presentasi" dengan satuan "menit", textarea "Rubrik khusus dari panitia atau dosen" (label "opsional").
  Tombol primary lebar penuh "Periksa deck" (nonaktif sampai 01–03 terisi).
- Kanan (sticky, lebar 360): kartu butter "Ringkasan" berisi Tema, Penguji, Deck, Acara, Durasi — terisi seiring pilihan, yang belum diisi tampil "–".

Varian (frame terpisah):
1. Awal: hanya 01 aktif, 02–04 terkunci, ringkasan kosong.
2. Sebagian: 01 Teknik dan 02 Juri lomba terisi (chip contoh pertanyaan tampil), 03 aktif, 04 terkunci.
3. Lengkap: deck terpilih ("proposal-lomba.pdf · 12 slide · 3,2 MB" + link "Ganti"), 04 terisi (Lomba, 7 menit), tombol aktif.
4. Deck ditolak: di area unggah tampil "presentasi.pptx" dengan ikon error dan teks "PowerPoint belum bisa. Ekspor ke PDF dulu: File → Export → PDF."
5. Deck terlalu besar: "File lebih dari 20 MB. Kompres PDF-nya dulu, ya."
```

## Prompt 17 — Hasil cek deck

```
Pakai design system AI Penguji termasuk komponen Visualisasi Data. Buat frame "Hasil cek deck" (desktop 1440) di page "Latihan Baru". Jika sudah ada, timpa.

1. Header aplikasi.
2. Baris judul: caption "Teknik · Juri lomba · Lomba · 7 menit"; H1 "Deck kamu siap diuji."; badge "Sesuai" (ikon centang + teks) dan body 2 kalimat: "Isi deck cocok dengan tema Teknik dan gaya bertanya juri lomba. Ada beberapa slide yang sebaiknya dirapikan dulu."
3. Kartu putih lebar penuh "Kepadatan slide":
- Kalimat kesimpulan "3 slide terlalu padat, 1 slide hurufnya kekecilan."
- Strip slide: deret 12 kotak thumbnail bernomor (rasio 16:9, lebar ±88). Di bawah tiap kotak bar vertikal kecil jumlah kata, dengan garis putus-putus batas ideal "40 kata". Slide 4 (78 kata), 6 (96 kata), 9 (64 kata) melewati garis dan diberi penanda rust dengan ikon !. Slide 9 juga diberi chip "Huruf 11pt".
- Di bawah strip: chip catatan "Slide 6 · Terlalu padat · 96 kata", "Slide 9 · Huruf 11pt, idealnya ≥ 18pt". Link "Lihat sebagai tabel".
4. Bento 2 kartu:
- Kartu navy "Alur": checklist putih dengan ikon (✓ / ✗ + teks): Masalah di awal ✓ · Tujuan jelas ✓ · Metode sebelum hasil ✓ · Ada data/bukti ✗ "baru muncul di slide 6" · Ada kesimpulan ✓.
- Kartu butter "Istilah yang perlu dicek": 2 baris, masing-masing istilah · slide · saran: "akurasi tinggi · slide 7 · sebutkan angkanya, mis. akurasi 92%"; "user friendly · slide 3 · mudah digunakan".
5. Tombol primary "Lanjut ke cek suara" + link "Ganti deck".

Varian (frame terpisah):
1. Memeriksa: kartu tengah dengan daftar langkah "Membaca 12 slide ✓ · Menghitung kepadatan teks ✓ · Mengecek kesesuaian tema…".
2. Sebagian sesuai: H1 "Deck kamu lumayan nyambung." badge "Sebagian" + alasan; tombol tetap "Lanjut ke cek suara".
3. Tidak sesuai: H1 "Hmm, deck ini kurang nyambung sama penguji pilihanmu." badge "Tidak sesuai" + body "Isi deck kurang sesuai dengan tema Teknik untuk Juri lomba. Pertanyaannya mungkin kurang tepat." Tombol primary "Ganti deck" + link "Tetap lanjut".
4. Deck tanpa teks: H1 "Teks di deck ini nggak kebaca." body "Kemungkinan hasil scan atau gambar. Coba ekspor ulang dari file aslinya." tombol "Ganti deck".
```

## Prompt 18 — Landing, bagian "Yang diukur"

```
Pakai design system AI Penguji. Di frame Landing desktop 1440 dan mobile 390, ubah HANYA bagian "Yang diukur" (blok navy penuh, dua kolom). Bagian lain jangan diubah.
- H2 putih "Yang diukur".
- Kolom kiri, judul H3 butter "Dihitung pasti oleh sistem", daftar dengan ikon centang kecil: kepadatan teks slide · ukuran huruf · kecepatan bicara · kata penambal · jeda · seberapa banyak baca slide · ketepatan waktu · angka yang diucapkan vs angka di slide · lama diam sebelum menjawab.
- Kolom kanan, judul H3 butter "Dinilai AI, selalu dengan bukti", daftar: kesesuaian deck dengan tema · alur deck · ketepatan istilah · ketepatan jawaban · penguasaan konsep · jawaban berbasis data · struktur jawaban · bahasa & sikap.
- Di bawah kedua kolom, caption putih: "Setiap penilaian AI disertai kutipan ucapanmu, menit, dan nomor slide."
Mobile: dua kolom ditumpuk.
Pastikan juga tombol "Mulai latihan" di Landing mengarah ke frame Masuk.
```

## Prompt 19 — Halaman pendukung

```
Pakai design system AI Penguji. Buat page "Pendukung" berisi frame berikut. Jika sudah ada, timpa.
1. "404" (desktop 1440, header publik): angka "404" Bricolage ExtraBold sangat besar warna butter, di depannya H1 "Halamannya nggak ketemu." + tombol primary "Balik ke profil".
2. "500" (desktop 1440): H1 "Ada yang error di sisi kami." body "Coba muat ulang. Data latihanmu aman." tombol primary "Muat ulang".
3. "Buka di laptop" (mobile 390): muncul saat membuka presentasi dari HP. H1 "Presentasi lebih enak di laptop." body "Buka AI Penguji di laptop pakai Chrome atau Edge. Di HP kamu tetap bisa baca laporan." tombol primary lebar penuh "Lihat profil".
4. "Strip mode demo": strip setinggi 40 di atas header aplikasi, latar butter, teks "Mode demo untuk juri · 30 sesi per hari · pakai deck contoh." + link "Pakai deck contoh". Tampilkan di atas salinan frame Profil.
Tanpa ilustrasi dekoratif.
```

## Prompt 20 — Periksa semua

```
Periksa SEMUA page AI Penguji, perbaiki otomatis, lalu laporkan apa yang diperbaiki:
- Alur: Landing → Masuk → Persetujuan → Kenalan dulu → Profil → Latihan baru → Hasil cek deck → Cek suara → Presentasi → Transisi ke Tanya Jawab → Tanya Jawab → Laporan → Profil. Laporkan layar yang hilang atau tombol yang tidak mengarah ke layar berikutnya. Tidak boleh ada page Dashboard, Riwayat, Analisis, atau form wizard 4 langkah.
- Header semua page: Profil · Latihan baru · Keluar.
- Teks yang memakai Inter, tidak memakai text style, atau di bawah 13px.
- Kontras di bawah WCAG AA; status atau penanda grafik yang hanya dibedakan warna.
- Komponen di luar design system; spasi bukan kelipatan 4; elemen bertumpuk atau terpotong.
- Grafik tanpa kalimat kesimpulan, tanpa label angka, atau tanpa "Lihat sebagai tabel".
- Pelanggaran DILARANG: gaya retro, grain, bayangan keras, gradien, glassmorphism, glow, ikon sparkle/robot, ilustrasi generik, radar/donut/gauge, kartu di dalam kartu, stiker/color blocking di layar presentasi & tanya jawab.
- Teks atau fitur yang tidak ada di prompt (mis. "Mode santai/standar/ketat", unggah PPTX diterima, checkbox email).
```
