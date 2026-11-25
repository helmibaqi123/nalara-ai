# AI Penguji

Simulator penguji berbasis AI untuk mahasiswa: unggah deck PDF, presentasi dengan suara, jawab pertanyaan lisan dari AI yang berperan sebagai dosen, juri lomba, profesional, atau teman sebaya, lalu terima laporan skor per aspek beserta bukti dan saran. Sub-tema SDG 4 (Quality Education).

> Status: **draf dokumen**, kode belum ditulis. Semua dokumen perlu direview tim.

## Struktur folder (urut dari perencanaan sampai produksi)

```
PitchLab-AI/
├── README.md                          ← peta proyek (file ini)
├── CLAUDE.md                          ← aturan untuk AI coding        (nama WAJIB tetap)
├── .env.example                       ← daftar environment variable   (nama WAJIB tetap)
├── .gitignore                         ← file yang tidak boleh masuk Git (nama WAJIB tetap)
├── .github/pull_request_template.md   ← template PR GitHub            (nama WAJIB tetap)
│
├── dokumen-proyek/
│   ├── 01-perencanaan-produk/         ← APA yang dibangun dan UNTUK SIAPA
│   │   ├── ringkasan-proyek-dan-asumsi.md
│   │   ├── kebutuhan-produk-prd.md
│   │   └── diagram-use-case-dan-activity.md
│   ├── 02-arsitektur-dan-data/        ← BAGAIMANA sistemnya bekerja
│   │   ├── arsitektur-dan-tech-stack.md
│   │   ├── struktur-database.md
│   │   └── kontrak-api-openapi.yaml
│   ├── 03-keamanan-dan-privasi/
│   │   └── keamanan-dan-privasi-data.md
│   ├── 04-akun-dan-biaya/
│   │   └── akun-api-key-dan-batas-biaya.md
│   ├── 05-persiapan-pengembangan/     ← aturan kerja & daftar tugas sebelum coding
│   │   ├── aturan-git-dan-deploy.md
│   │   └── daftar-tugas-pengerjaan.md
│   ├── 06-pengembangan/               ← saat menulis kode
│   │   └── cara-kerja-per-task.md
│   ├── 07-pengujian/
│   │   └── rencana-pengujian.md
│   └── 08-rilis-dan-produksi/
│       ├── checklist-sebelum-rilis.md
│       └── panduan-saat-ada-masalah.md
│
├── modul-penilaian/                   ← data penilaian (dibaca kode)
│   ├── tema-bidang-ilmu/              (pendidikan, sosial, ekonomi, teknik, kesehatan, lainnya)
│   ├── role-penguji/                  (dosen, juri, profesional, teman_sebaya)
│   ├── rubrik-dan-bobot-per-role.json
│   ├── jenis-acara.json
│   └── daftar-kata-penambal.json
│
└── prompt-ai/                         ← instruksi LLM, urut sesuai alur sesi latihan
    ├── 0-aturan-umum-semua-prompt.md
    ├── 1-periksa-deck.md
    ├── 2-periksa-bahasa-presentasi.md
    ├── 3-buat-pertanyaan.md
    ├── 4-nilai-jawaban.md
    └── 5-tulis-saran-laporan.md
```

File yang dibuat belakangan, saat tahapnya berjalan:
- `06-pengembangan/catatan-serah-terima-sesi-ai.md` — dibuat saat sesi AI terlalu panjang (Prompt 8F)
- `07-pengujian/hasil-kalibrasi-stt-dan-ambang.md` — hasil task T22

## Padanan dengan Vibe Coding Kit

Prompt di kit memakai nama aslinya (misalnya `docs/PRD.md`). **Saat menempel prompt dari kit, ganti nama file di prompt dengan nama di kolom kiri.**

| Di proyek ini (`dokumen-proyek/…`) | Nama di kit | Prompt kit |
|---|---|---|
| `01-perencanaan-produk/ringkasan-proyek-dan-asumsi.md` | `docs/PROJECT_BRIEF.md` | 12A, 12B, 12C |
| `01-perencanaan-produk/kebutuhan-produk-prd.md` | `docs/PRD.md` | 1A, 1B |
| `01-perencanaan-produk/diagram-use-case-dan-activity.md` | – (tambahan, untuk proposal) | – |
| `02-arsitektur-dan-data/arsitektur-dan-tech-stack.md` | `docs/ARCHITECTURE.md` | 2A, 2B, Add-on C |
| `02-arsitektur-dan-data/struktur-database.md` | `docs/DATA_MODEL.md` | 3A, 3C |
| `02-arsitektur-dan-data/kontrak-api-openapi.yaml` | `docs/openapi.yaml` | 3B |
| `03-keamanan-dan-privasi/keamanan-dan-privasi-data.md` | `docs/SECURITY.md` | 4A–4C, Add-on F |
| `04-akun-dan-biaya/akun-api-key-dan-batas-biaya.md` | `docs/ACCOUNTS.md` | 5A, 5C |
| `.env.example` | `.env.example` | 5B |
| `05-persiapan-pengembangan/aturan-git-dan-deploy.md` | `docs/WORKFLOW.md` | 6B, 6C |
| `CLAUDE.md` | `CLAUDE.md` | 7A |
| `05-persiapan-pengembangan/daftar-tugas-pengerjaan.md` | `docs/TASKS.md` | 7B |
| `06-pengembangan/cara-kerja-per-task.md` | – (ringkasan Phase 8) | 8A–8F |
| `06-pengembangan/catatan-serah-terima-sesi-ai.md` | `docs/HANDOFF.md` | 8F |
| `07-pengujian/rencana-pengujian.md` | `docs/TEST_PLAN.md` | 9A–9E |
| `08-rilis-dan-produksi/checklist-sebelum-rilis.md` | `docs/RELEASE_CHECKLIST.md` | 10A |
| `08-rilis-dan-produksi/panduan-saat-ada-masalah.md` | `docs/RUNBOOK.md` | 10B–10D |

## Urutan pengerjaan

1. **Perencanaan produk** (01): sepakati ringkasan, asumsi, dan PRD.
2. **Desain UI/UX**: dibuat langsung di Figma lewat FigCraft (task TUX), paralel dengan tahap 02–04. Link Figma ditempel di `CLAUDE.md`.
3. **Arsitektur, keamanan, akun** (02–04).
4. **Persiapan pengembangan** (05): fondasi repo, aturan Git, daftar tugas.
5. **Pengembangan** (06): satu task per putaran.
6. **Pengujian** (07): berjalan bersama pengembangan, ditambah evaluasi LLM dan kalibrasi sebelum demo.
7. **Rilis dan produksi** (08): checklist, lalu deploy.

## Kenapa beberapa nama tidak diubah

- `CLAUDE.md` dibaca otomatis oleh Claude Code. Kalau memakai tool lain, ganti sesuai tool-nya: `AGENTS.md` atau `.cursorrules`.
- `README.md`, `.env.example`, `.gitignore`, `.github/` adalah nama standar GitHub dan tool lain.
- Folder kode yang dibuat di task T00 (`src/`, `tests/`, `supabase/`) memakai nama standar Next.js dan Supabase CLI.
- `id` di dalam file `prompt-ai/` (misalnya `deck-review`) tetap bahasa Inggris karena dipakai kode dan log. Nama filenya bebas diganti.

## Setup (diisi setelah task T00)
1. `git clone` dan `npm ci`
2. `cp .env.example .env.local`, lalu isi key dev (lihat `dokumen-proyek/04-akun-dan-biaya/`)
3. `npm run db:start && npm run db:reset`
4. `npm run dev` → http://localhost:3000
5. `npm run test`

## Lisensi
MIT (sesuaikan dengan ketentuan lomba).
