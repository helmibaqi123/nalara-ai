## Apa yang berubah
<!-- Task ID dari dokumen-proyek/05-persiapan-pengembangan/daftar-tugas-pengerjaan.md dan ringkasan 1–3 kalimat -->
Task: T__

## Cara mengetes
<!-- Langkah klik / curl. Sertakan akun seed yang dipakai. -->

## Risiko
<!-- Data user, biaya API, migration, perubahan kontrak API? -->

## Checklist
- [ ] lint, typecheck, test, test:int hijau
- [ ] Test baru dari acceptance criteria
- [ ] `02-arsitektur-dan-data/kontrak-api-openapi.yaml` / `02-arsitektur-dan-data/struktur-database.md` diperbarui bila kontrak berubah
- [ ] Endpoint baru tercakup test otorisasi (401 / 404 lintas user)
- [ ] Tidak ada secret, `.env`, data user asli, atau `console.log`
- [ ] Tidak ada teks deck/transkrip/PII di log
- [ ] Input divalidasi zod `.strict()` di server
- [ ] Output LLM divalidasi skema & kutipan dicek
- [ ] Prompt berubah → `npm run eval` dijalankan, hasil terlampir
- [ ] Dependency baru disetujui (nama, maintainer, lisensi dicek)
- [ ] 🔒 Area sensitif → reviewer kedua
