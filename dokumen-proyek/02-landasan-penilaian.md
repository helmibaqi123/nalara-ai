# Landasan Penilaian — Nalara

> Apa yang dinilai, mengapa, dan dari mana angkanya. Angka resmi dipakai kode: `modul-penilaian/rubrik-dan-bobot.json`. Diperbarui 26 Nov 2026.

## 1. Cara memilih aspek
1. Cari apa yang biasanya dinilai dalam presentasi (rubrik resmi dan akademik).
2. Cocokkan dengan teknologi. Dipakai hanya jika **jelas sebagai aspek penilaian** dan **bisa diukur**.

## 2. Yang biasanya dinilai
Angka = jumlah rubrik yang menyebutnya. Indonesia (4): Pilmapres, PIMNAS, sidang UNAS, final SEVENT X. Internasional (3): AAC&U VALUE, PSCR, Van Ginkel (dibaca dari ringkasan, bukan teks lengkap).

| Yang dinilai | Indonesia | Internasional |
|---|---|---|
| Struktur dan alur | 3 | 3 |
| Penguasaan materi dan isi | 3 | 3 |
| Bukti atau data pendukung | 3 | 2 |
| Bahasa | 3 | 2 |
| Tanya jawab | 4 | 0 |
| Alat bantu visual | 3 | 1 |
| Waktu | 3 | 0 |
| Sikap dan etika | 3 | 0 |
| Suara dan kelancaran | 1 | 2 |
| Nonverbal | 0 | 3 |
| Substansi karya | 3 | 0 |

## 3. Sebelas aspek yang dinilai

| Aspek (id) | Landasan | Cara ukur | Keandalan (belum diuji) |
|---|---|---|---|
| Ketepatan jawaban (`ketepatan_jawaban`) | Pilmapres, PIMNAS, SEVENT X | STT + LLM ceklis | Sedang |
| Penguasaan materi (`penguasaan_materi`) | PIMNAS, UNAS | STT + LLM, dibandingkan slide | Sedang |
| Cara menjawab (`cara_menjawab`) | Pilmapres, UNAS | STT + LLM | Sedang |
| Kesigapan (`kesigapan`) | Pilmapres | Kode: jeda sebelum bicara | Cukup tinggi |
| Struktur dan alur (`struktur_alur`) | Pilmapres, PIMNAS, UNAS, internasional | pdf.js + LLM | Sedang |
| Waktu dan proporsi (`waktu_proporsi`) | Pilmapres, PIMNAS, SEVENT X | Kode | Tinggi |
| Cakupan materi dan angka (`cakupan_materi`) | Pilmapres, PIMNAS | STT + kode/LLM | Sedang |
| Bahasa dan sikap (`bahasa_sikap`) | Pilmapres, UNAS, SEVENT X | STT + LLM | Sedang |
| Keterbacaan dan keringkasan slide (`keterbacaan_slide`) | PIMNAS, Pilmapres | pdf.js + kode | Tinggi untuk teks |
| Terpaku pada slide (`terpaku_slide`) | Pilmapres, VALUE | STT + kode | Sedang |
| Kata penambal (`kata_penambal`) | Pilmapres, VALUE | STT + kode | **Perkiraan.** Tanpa pancingan Whisper membuangnya (0 dari 4); dengan contoh ujaran ragu di parameter `prompt`, 4 dari 4 pada satu rekaman uji (27 Nov). Belum diuji pada banyak pembicara |

### Tidak dinilai
| Hal | Alasan |
|---|---|
| Tempo bicara | Hanya ditampilkan. Disebut di contoh rubrik magang UI, tetapi belum ada angka acuan bahasa Indonesia (studi Surakarta, percakapan: rata-rata sekitar 104–119 kata/menit) |
| Nonverbal (kontak mata, gestur) | Perlu kamera; berat dan menyangkut privasi |
| Intonasi | Ambang tidak jelas |
| Jeda dan artikulasi | Tidak bisa diukur andal |
| Substansi karya (orisinalitas, validitas data, manfaat) | Tidak bisa dipastikan LLM |

## 4. Bobot

`skor total = Σ (skor aspek × bobot kelompok acara × bobot aspek dalam kelompok)`. Aspek yang gagal diukur ditandai dan bobotnya dibagi ulang.

| Jenis acara | Tanya jawab | Penyampaian | Slide | Dasar |
|---|---|---|---|---|
| Sidang skripsi/TA | 60 | 30 | 10 | Rubrik: UNAS, Trunojoyo |
| Lomba | 40 | 45 | 15 | Rubrik: Pilmapres, PIMNAS, final SEVENT X |
| Seminar proposal | 30 | 55 | 15 | Rubrik: IBI Kesatuan |
| Presentasi proyek | 30 | 50 | 20 | Penalaran (acuan PIMNAS karsa cipta, SEVENT X) |
| Presentasi kelas | 20 | 60 | 20 | Penalaran |
| Lainnya | 35 | 50 | 15 | Penalaran (rata-rata lima acara) |

Dari tiap rubrik hanya komponen yang bisa diukur yang diambil, lalu dinormalkan ke 100 dan dibulatkan. Porsi slide sebagian asumsi.

Pembagian dalam kelompok (sama untuk semua acara, penalaran mengacu Pilmapres):
- **Tanya jawab:** ketepatan 35, penguasaan 30, cara menjawab 25, kesigapan 10
- **Penyampaian:** struktur 30, bahasa dan sikap 20, waktu 15, cakupan 15, terpaku slide 10, kata penambal 10
- **Slide:** keterbacaan dan keringkasan 100

Laporan wajib menampilkan bobot tiap aspek, rumus, dan label "dari rubrik" atau "penalaran tim".

## 5. Ambang

| Ukuran | Skor 100 | Skor 0 | Dasar |
|---|---|---|---|
| Huruf terkecil | ≥ 18 pt | ≤ 10 pt | Pedoman aksesibilitas (minimal 18); batas nol penalaran |
| Kata per slide | ≤ 40 | ≥ 90 | Penalaran tim. Pembanding: Garner dkk. (ASEE 2011), rata-rata 33 kata per slide pada penyaji nominasi makalah terbaik pendidikan teknik |
| Kata penambal per menit | ≤ 5 | ≥ 12 | Laske & DiGennaro Reed 2024, bahasa Inggris* |
| Selisih durasi dari target | ≤ 10% | ≥ 50% | Penalaran |
| Jeda sebelum menjawab | ≤ 5 dtk | ≥ 15 dtk | Penalaran (termasuk menekan tombol) |
| Ucapan yang sama dengan teks slide | ≤ 60% | ≥ 95% | Penalaran |

\* Dari ringkasan abstrak (diuji 0, 2, 5, dan 12 kata penambal per menit); naskah penuh belum dibaca.

- Di antara dua batas, skor turun merata.
- Keterbacaan slide: skor tiap slide = rata-rata skor huruf dan skor jumlah kata, lalu dirata-rata antarslide.
- Struktur dan alur: persentase butir terpenuhi dari ceklis susunan deck dan ceklis alur ucapan.
- Waktu per slide hanya ditampilkan; yang dinilai baru selisih durasi total karena belum ada ambang per slide.
- Ceklis: persentase butir terpenuhi. Bahasa dikurangi 6 per temuan, cakupan 10 per temuan.
- Bukti hanya wajib untuk klaim bahwa sesuatu ada (mis. menyebut data, menebak, bagian tersedia). Penilaian "tidak ada" tetap dihitung tanpa kutipan. Butir mana yang wajib berbukti: `evidence_required_when`.
- Jawaban tanpa isi (kosong, "tidak tahu" tanpa penjelasan, minta dilewati): butir di `no_substance_failed_items` dianggap tidak terpenuhi; kesopanan tetap dinilai apa adanya. Mengakui keterbatasan dengan alasan tidak dihukum.
- Salam pembuka atau penutup yang tidak ada menjadi temuan bahasa yang dibuat kode.
- Batas jawaban 2 menit per pertanyaan: **penalaran tim**, belum ada acuan tertulis. Bukan komponen skor; keringkasan dinilai di "cara menjawab".
- Ukuran huruf PDF dinormalkan: `ukuran × 540 / tinggi halaman`.
- "Ucapan sama dengan teks slide" = porsi ucapan (n-gram) yang berasal dari teks slide yang sedang tampil.

## 6. Pilihan form

| Jenis acara | Role | Landasan jenis acara |
|---|---|---|
| Seminar proposal | Dosen | IBI Kesatuan |
| Sidang skripsi/TA | Dosen | UNAS, Trunojoyo |
| Presentasi proyek | Profesional, Dosen | UNJ (capstone) |
| Lomba | Juri, Profesional | PIMNAS, Pilmapres |
| Presentasi kelas | Dosen, Teman sebaya | Contoh rubrik Belmawa |
| Lainnya | Semua | – |

Pasangan role dengan acara adalah keputusan tim. **Belum ada landasan tertulis untuk daftar tema dan role**; lengkapi sebelum menulis proposal.

## 7. Batasan yang harus disampaikan jujur
- Sistem menilai penyampaian, jawaban, dan bentuk slide, **bukan substansi karya**.
- AI bisa keliru; hasil adalah umpan balik latihan, bukan penilaian resmi.
- Ambang belum dikalibrasi.
- Usia 18+ berdasarkan pengakuan pengguna.

## 8. Data urgensi untuk proposal (hasil cek)

| Klaim di rekap awal | Hasil cek | Saran |
|---|---|---|
| 86% mahasiswa cemas presentasi | Hanya 30 mahasiswa Pendidikan Biologi satu kampus | Sebutkan konteksnya |
| 52% | Tidak ditemukan | Hapus jika tanpa sumber |
| Tanya jawab sidang 40–60 menit | Didukung; Fisika Unair 85–90 dari 120 menit | Kutip dokumen Unair |
| 20 dari 30 menit Pilmapres | Tidak ada di pedoman nasional Sarjana 2026 | Ganti: tanya jawab 50% nilai presentasi gagasan; PIMNAS 15 dari 25 menit |
| Simulasi Rp100 ribu/jam – Rp1–2 juta | Cuplikan pencarian: tutor Rp50–250 ribu/jam, paket Rp300–800 ribu | Cek ulang sebelum dikutip |

## 9. Sumber
- [Pilmapres Sarjana 2026](https://lldikti15.kemdiktisaintek.go.id/wp-content/uploads/2026/03/2-Panduan-Pilmapres-Sarjana-2026.pdf)
- [PIMNAS 39 (2026)](https://simbelmawa.kemdiktisaintek.go.id/portal/wp-content/uploads/2026/10/Panduan-PIMNAS_39_2026.pdf)
- [SK pedoman skripsi UNAS](https://ftki.unas.ac.id/wp-content/uploads/2024/03/02.050-Tahun-2023-SK-Dekan-Pedoman-Pelaksanaan-Skripsi-1-1.pdf)
- [Lembar penilaian sidang Trunojoyo](https://pif.trunojoyo.ac.id/wp-content/uploads/LEMBAR-PENILAIAN-UJIAN-SIDANG-SKRIPSI.pdf)
- [Tata tertib sidang Fisika Unair](https://fisika.fst.unair.ac.id/wp-content/uploads/sites/18/2026/06/Tata-Tertib-Sidang-Skripsi-signed.pdf)
- [Seminar proposal IBI Kesatuan](https://vokasi.ibik.ac.id/wp-content/uploads/2025/10/Panduan-Penyelenggaraan-Seminar-Proposal-dan-Sidang-Skripsi-Prodi-Bisnis-Digital-Fakultas-Vokasi-IBI-Kesatuan-OK-Revisi.pdf)
- [Capstone Design FT UNJ](https://ft.unj.ac.id/gpjm/wp-content/uploads/2026/04/PEDOMAN-PELAKSANAAN-CAPSTONE-DESIGN-FT-UNJ.pdf)
- [Rubrik presentasi (Belmawa)](https://www.warmadewa.ac.id/assets/CKImages/files/PANDUAN%20LATIHAN%20PEMBUATAN%20RUBRIK.pdf)
- [Rencana mata kuliah magang UI](https://accounting.feb.ui.ac.id/wp-content/uploads/materi-unduh/contoh-brp/BRP_Magang.pdf)
- [AAC&U VALUE Oral Communication (salinan University of Texas at Tyler)](https://uttyler.edu/offices/continuous-improvement-and-accreditation/files/value-oral-communication.pdf)
- [PSCR](https://www.semanticscholar.org/paper/The-Development-and-Test-of-the-Public-Speaking-Schreiber-Paul/668c2013dd1d209dce1916f8dee9578077561f0d)
- [Van Ginkel dkk.](https://research.wur.nl/en/publications/assessing-oral-presentation-performance-designing-a-rubric-and-te/)
- [Ukuran huruf (aksesibilitas)](https://www.wellbeing.pitt.edu/disability-access-accommodations/digital-accessibility/presentations)
- [Studi desain slide](https://peer.asee.org/assertion-evidence-slides-appear-to-lead-to-better-comprehension-and-recall-of-more-complex-concepts.pdf)
- [Studi kata penambal](https://onlinelibrary.wiley.com/doi/abs/10.1002/jaba.1093)
- [Kecepatan bicara, Surakarta](https://penerbitadm.pubmedia.id/index.php/iso/article/download/2047/2318/12121)
- [Studi kecemasan 86%](https://ejurnalunsam.id/index.php/jempa/article/view/10213)
