# Cara Kerja per Task (Pengembangan)

> Tahap 07 · Pengembangan. Ringkasan Phase 8 Vibe Coding Kit yang disesuaikan untuk proyek ini. Ulangi untuk setiap task di `05-persiapan-pengembangan/daftar-tugas-pengerjaan.md`.

## Siklus satu task

| Langkah | Prompt kit | Yang dilakukan |
|---|---|---|
| 1. Rencana | 8A | AI membaca `CLAUDE.md` + task + dokumen terkait, menulis rencana. **Belum ada kode.** Tim menyetujui. |
| 2. Test dulu | 8B | Tulis test dari acceptance criteria (PRD), pastikan gagal, lalu implementasi minimal sampai lulus. |
| 3. Cek desain | – | Bandingkan layar dengan desain Figma (termasuk keadaan kosong/loading/error). |
| 4. Review | 8C (+4B untuk area 🔒) | Review diff seolah orang lain; area sensitif juga security review. |
| 5. Coba manual | – | Jalankan fiturnya sendiri di browser. |
| 6. Commit | – | Commit kecil, Conventional Commits. |

## Saat ada bug
Pakai Prompt 8D: tulis test yang mereproduksi bug dulu, cari akar masalah, perbaikan minimal, cek pola serupa di tempat lain.

## Saat sesi AI terlalu panjang
Pakai Prompt 8F dan simpan hasilnya di `06-pengembangan/catatan-serah-terima-sesi-ai.md`, lalu mulai sesi baru.

## Cek di akhir setiap task
- [ ] Diff sudah dibaca, bukan hanya menekan accept
- [ ] Fitur dicoba manual
- [ ] lint, typecheck, test hijau
- [ ] Tampilan sesuai desain Figma
