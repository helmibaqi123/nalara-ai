# Keamanan dan Privasi — AI Penguji

> **[REVIEW]** = wajib dibaca manusia sebelum digabung.

## 1. Yang dilindungi
Rekaman suara, teks deck dan transkrip (bisa berupa penelitian belum terbit), email dan nama, API key, kuota AI bersama, integritas skor.

## 2. Ancaman utama dan mitigasi
| Ancaman | Mitigasi | Prioritas |
|---|---|---|
| Membaca sesi pengguna lain (IDOR) | Cek kepemilikan di server + RLS, balas 404 | Tinggi |
| Memalsukan skor lewat key publik | Tanpa policy INSERT/UPDATE untuk `authenticated` | Tinggi |
| Secret bocor di repo publik | `.gitignore`, secret scanning + push protection | Tinggi |
| Menghabiskan kuota AI | Login Google, kuota per akun, idempotency, batas durasi | Tinggi |
| Prompt injection dari deck atau ucapan | Isi pengguna sebagai data di dalam tag, baris perintah dibuang kode, pengingat setelah data, JSON dipaksa skema, bukti dicek, skor dari kode. Saringan bukan jaminan | Tinggi |
| Upload bukan audio atau ke path orang lain | Path dari server, cek ukuran, MIME, magic bytes; bucket privat | Tinggi |
| Transkrip masuk log | Logger hanya field yang diizinkan; body tidak di-log | Tinggi |
| Output LLM berisi HTML | Dirender sebagai teks, tanpa `dangerouslySetInnerHTML` | Sedang |
| Cron dipanggil orang luar | Bearer `CRON_SECRET` | Sedang |

## 3. Autentikasi **[REVIEW]**
- Google saja (scope email dan profil). Google memverifikasi kepemilikan email; tidak ada email verifikasi dari aplikasi.
- Server memverifikasi sesi di tiap permintaan dengan `getUser()`, **bukan** `getSession()`.
- `proxy.ts` me-refresh sesi dan melindungi rute.
- Wajib persetujuan 18+ dan pemrosesan data sebelum sesi pertama.
- Status mahasiswa dan usia tidak diverifikasi.

## 4. Input dan output
- zod `.strict()` di setiap route handler.
- Header (**[REVIEW]**, `next.config.ts`): CSP (`default-src 'self'`; `connect-src` hanya situs sendiri dan Supabase; `worker-src`/`media-src 'self' blob:`; `object-src 'none'`; `form-action 'self'`; `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy: microphone=(self)`.
- Batas CSP: tanpa nonce, sehingga script inline masih diizinkan. Perlindungan XSS tetap bertumpu pada perenderan teks (bukan HTML).
- Mutasi: cek header `Origin`; cookie SameSite=Lax.

## 5. Privasi
| Penyedia | Menerima | Catatan (dicek 26 Nov 2026) |
|---|---|---|
| Groq | rekaman suara | Ketentuan: tidak boleh dipakai melatih tanpa izin. Default tidak disimpan; log hingga 30 hari untuk gangguan/penyalahgunaan; disimpan di AS. Aktifkan *Zero Data Retention* |
| Google Gemini (gratis) | teks slide, transkrip | **Dipakai mengembangkan produk Google dan bisa dibaca peninjau manusia.** Google meminta data sensitif/pribadi tidak dikirim. Risiko diterima untuk MVP dengan syarat disampaikan jujur |
| Supabase | semua data tersimpan | Region Singapura |
| Vercel | lalu lintas | – |

- Kalimat persetujuan: lihat [01-kebutuhan-produk.md](01-kebutuhan-produk.md) §3.
- Peringatan sebelum unggah: "Jangan unggah materi rahasia atau data pribadi."
- Tidak mengirim email, nama, atau user ID ke penyedia AI.
- Hak pengguna: lihat laporan dan transkrip, hapus latihan, hapus akun.
- Retensi (cron harian, `lib/cleanup.ts`): audio tertinggal dan salinan respons sementara > 24 jam dihapus; sesi yang berhenti sebelum tanya jawab dikosongkan setelah 24 jam, tanya jawab yang tidak diselesaikan setelah 7 hari. Teks slide dihapus setelah laporan dibuat.
- UU PDP (UU 27/2022): konfirmasi interpretasi ke ahli bila produk dipakai di luar lomba.

## 6. Wajib review manusia
`proxy.ts` dan auth, `lib/supabase/admin.ts`, `getOwnedSession`, migration dan RLS, hapus akun, `internal/cleanup`, `lib/ai/*` dan `prompt-ai/*`, security headers, halaman kebijakan privasi.
