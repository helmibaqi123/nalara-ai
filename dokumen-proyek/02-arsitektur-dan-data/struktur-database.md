# Struktur Database — AI Penguji

> Nama di Vibe Coding Kit: `DATA_MODEL.md`

> Output Phase 3A + 3C. Database: Supabase Postgres. Akses: `supabase-js` + migration SQL (`supabase/migrations`).
> Konvensi: `snake_case`, PK `uuid` (`gen_random_uuid()`), waktu `timestamptz` UTC, setiap tabel punya `created_at`, `updated_at` (trigger `set_updated_at`). Data pengguna selalu punya kolom `user_id` untuk RLS.

## 1. Entitas

### `profiles` — 1:1 dengan `auth.users`
| Field | Tipe | Null | Default | Catatan |
|---|---|---|---|---|
| id | uuid PK | – | – | FK `auth.users.id` ON DELETE CASCADE |
| display_name | text | ya | – | **PII**, ≤ 60 char |
| institution | text | ya | – | **PII**, ≤ 120 char |
| study_program | text | ya | – | ≤ 120 char |
| age_confirmed_at | timestamptz | ya | – | wajib terisi sebelum membuat sesi |
| is_demo | boolean | – | false | akun demo juri (kuota berbeda) |
| daily_session_quota | smallint | – | 3 | override per akun (demo: 30) |
| created_at / updated_at | timestamptz | – | now() | |

### `consents`
| Field | Tipe | Null | Catatan |
|---|---|---|---|
| id | uuid PK | – | |
| user_id | uuid FK profiles | – | CASCADE |
| kind | `consent_kind` enum: `age_18`, `data_processing` | – | |
| version | text | – | mis. `2026-11-v1` (sesuai `kebijakan-privasi`) |
| accepted_at | timestamptz | – | |
| revoked_at | timestamptz | ya | mencabut `data_processing` = tidak bisa membuat sesi baru |
Unique: `(user_id, kind, version)`.

### `sessions`
| Field | Tipe | Null | Default | Catatan |
|---|---|---|---|---|
| id | uuid PK | – | | |
| user_id | uuid FK profiles | – | | CASCADE |
| status | `session_status` enum | – | `draft` | lihat state machine |
| failed_stage | text | ya | | `deck` / `presentation` / `qa` / `report` |
| theme_id | text | – | | id dari `modul-penilaian/tema-bidang-ilmu/*.json` (CHECK di kode via zod) |
| role_id | text | – | | `dosen` / `juri` / `profesional` / `teman_sebaya` |
| event_type_id | text | – | | `sidang_akhir`, `seminar_proposal`, `lomba`, `kelas`, `lainnya` |
| target_duration_sec | int | – | | CHECK 60–1200 |
| notes | text | ya | | ≤ 1.000 char, **dianggap data tidak tepercaya** |
| custom_rubric | text | ya | | ≤ 1.000 char, **data tidak tepercaya** |
| content_version | text | – | | versi modul `modul-penilaian/` saat sesi dibuat |
| deck_file_hash | text | ya | | SHA-256 PDF (cek file yang sama saat refresh) |
| deck_slide_count | smallint | ya | | CHECK 1–40 |
| deck_override | boolean | – | false | user tetap lanjut walau relevansi `tidak` |
| qa_question_target | smallint | – | 4 | 3–6, dari modul role |
| presentation_duration_ms | int | ya | | |
| total_score | numeric(5,2) | ya | | 0–100, diisi saat `completed` |
| completed_at | timestamptz | ya | | |
| created_at / updated_at | timestamptz | – | now() | |
Index: `(user_id, created_at desc)`, `(status, updated_at)` untuk pembersihan.

### `deck_slides`
| Field | Tipe | Null | Catatan |
|---|---|---|---|
| id | uuid PK | – | |
| session_id | uuid FK sessions | – | CASCADE |
| user_id | uuid | – | denormalisasi untuk RLS |
| slide_no | smallint | – | mulai 1 |
| title | text | ya | baris dengan huruf terbesar di slide |
| text | text | ya | **Data penelitian (sensitif)**; di-*null*-kan saat `completed` atau `abandoned` |
| word_count | int | – | dihitung server dari `text` |
| line_count | int | – | dari pdf.js |
| max_sentence_words | int | – | dihitung server |
| min_font_size_pt | numeric(5,1) | ya | dari pdf.js (client) |
| numbers | jsonb | – | angka yang terdeteksi di slide, untuk cakupan materi |
| flags | jsonb | – | `{dense:true, small_font:true, long_paragraph:true}` |
Unique: `(session_id, slide_no)`.

### `deck_reviews` — 1:1 sesi
| Field | Tipe | Null | Catatan |
|---|---|---|---|
| session_id | uuid PK FK | – | CASCADE |
| user_id | uuid | – | |
| status | `job_status` enum: `pending`, `done`, `failed` | – | |
| relevance | `relevance_level` enum: `sesuai`, `sebagian`, `tidak` | ya | |
| relevance_reason | text | ya | |
| flow_feedback | jsonb | ya | `{items:[{id, pass, slide_no, note}]}` (id checklist dari `prompt-ai/1-periksa-deck.md`) |
| term_feedback | jsonb | ya | `[{term, slide_no, suggestion}]` |
| llm_meta | jsonb | ya | `{provider, model, prompt_id, prompt_version, tokens_in, tokens_out}` |

### `recordings`
| Field | Tipe | Null | Catatan |
|---|---|---|---|
| id | uuid PK | – | |
| session_id | uuid FK | – | CASCADE |
| user_id | uuid | – | |
| kind | `recording_kind` enum: `presentation`, `answer` | – | |
| qa_turn_id | uuid FK qa_turns | ya | wajib jika `answer` |
| storage_path | text | – | `audio/{user_id}/{session_id}/{id}.{ext}` |
| mime_type | text | – | `audio/webm`, `audio/mp4`, `audio/ogg`, `audio/wav` |
| duration_ms | int | ya | CHECK ≤ 1.380.000 (23 menit) |
| size_bytes | int | ya | CHECK ≤ 25 MB |
| status | `recording_status` enum: `pending_upload`, `uploaded`, `transcribed`, `deleted`, `failed` | – | |
| deleted_at | timestamptz | ya | |
**Audio**: dihapus dari Storage segera setelah `transcribed`; baris tetap (metadata saja).

### `transcripts`
| Field | Tipe | Null | Catatan |
|---|---|---|---|
| id | uuid PK | – | |
| recording_id | uuid FK unique | – | CASCADE |
| session_id, user_id | uuid | – | |
| text | text | – | **PII/sensitif** (ucapan user) |
| words | jsonb | – | `[{w, start_ms, end_ms, conf?}]` |
| segments | jsonb | ya | `[{start_ms,end_ms,text,avg_logprob,no_speech_prob}]` |
| stt_meta | jsonb | – | provider, model, durasi audio, latensi |

### `slide_events`
| Field | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| session_id, user_id | uuid | |
| seq | smallint | urutan event; unique `(session_id, seq)` |
| slide_no | smallint | slide yang mulai ditampilkan |
| offset_ms | int | dari awal rekaman; CHECK ≥ 0, monoton naik (divalidasi zod) |

### `presentation_analyses` — 1:1 sesi
| Field | Tipe | Catatan |
|---|---|---|
| session_id | uuid PK FK | |
| user_id | uuid | |
| metrics | jsonb | keluaran `lib/analysis` (lihat skema `PresentationMetrics`): total & per slide (wpm, filler_per_min, fillers[], long_pauses[], reading_similarity, duration_ms), time_management, coverage (number_mismatches, skipped_points) |
| language_review | jsonb | keluaran LLM (kata tidak baku, campuran bahasa, sapaan) + bukti |
| analysis_version | text | versi kode analisis (konstanta di `lib/analysis`) |

### `qa_turns`
| Field | Tipe | Null | Catatan |
|---|---|---|---|
| id | uuid PK | – | |
| session_id, user_id | uuid | – | |
| seq | smallint | – | unique `(session_id, seq)` |
| parent_turn_id | uuid FK qa_turns | ya | terisi jika pertanyaan lanjutan |
| question_text | text | – | |
| question_basis | jsonb | – | `{slide_nos:[], aspect_focus:"penguasaan_konsep"}` |
| status | `turn_status` enum: `asked`, `answered`, `evaluated`, `failed` | – | |
| answer_text | text | ya | salinan transkrip jawaban |
| silence_before_ms | int | ya | jeda dari pertanyaan selesai dibacakan sampai kata pertama |
| filler_per_min | numeric(6,2) | ya | |
| wpm | numeric(6,2) | ya | |
| evaluation | jsonb | ya | checklist: `{core_answered, on_topic, consistent_with_deck, data_based, structured, guessing}` masing-masing `{value:bool, evidence:string|null}` |
| llm_meta | jsonb | ya | |
| asked_at / answered_at | timestamptz | ya | |

### `aspect_scores`
| Field | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| session_id, user_id | uuid | |
| aspect_id | text | dari `modul-penilaian/rubrik-dan-bobot-per-role.json` (mis. `kepadatan_teks`, `wpm`, `ketepatan_jawaban`) |
| category | `aspect_category` enum: `deck`, `delivery`, `qa` | |
| score | numeric(5,2) | 0–100 |
| weight | numeric(5,4) | bobot dari rubrik role, Σ = 1 per sesi |
| is_estimate | boolean | true untuk artikulasi/kejelasan |
| evidence | jsonb | `[{type:'quote'|'slide'|'metric', text, at_ms?, slide_no?}]` |
| created_at | timestamptz | |
Unique `(session_id, aspect_id)`. Index `(user_id, aspect_id, created_at)` untuk grafik statistik.

### `reports` — 1:1 sesi
| Field | Tipe | Catatan |
|---|---|---|
| session_id | uuid PK FK | |
| user_id | uuid | |
| total_score | numeric(5,2) | dari kode |
| summary | text | 2–3 kalimat (LLM) |
| advice | jsonb | `[{aspect_id, advice, example_from_user?}]` (LLM) |
| scoring_version | text | versi rubrik + versi kode skor |
| llm_meta | jsonb | |

### `api_usage`
| Field | Tipe | Catatan |
|---|---|---|
| id | bigint identity PK | |
| user_id | uuid | ya (null untuk job sistem) |
| session_id | uuid | ya |
| kind | text | `llm` / `stt` |
| provider, model, prompt_id | text | |
| tokens_in, tokens_out | int | ya |
| audio_seconds | numeric | ya |
| cost_estimate_idr | numeric(10,2) | dari tarif di env/konfigurasi |
| latency_ms | int | |
| status | text | `ok` / `error` / `fallback` |
| created_at | timestamptz | |
Index `(created_at)`, `(user_id, created_at)`.

### `idempotency_keys`
| Field | Tipe | Catatan |
|---|---|---|
| key | text | dari header `Idempotency-Key` (UUID dari client) |
| user_id | uuid | PK gabungan `(user_id, key)` |
| endpoint | text | |
| request_hash | text | hash body; key sama + body beda → 422 |
| response_status | int | ya |
| response_body | jsonb | ya |
| locked_until | timestamptz | mencegah dua proses bersamaan |
| created_at | timestamptz | dibersihkan > 48 jam |

## 2. ERD

```mermaid
erDiagram
  profiles ||--o{ consents : memberi
  profiles ||--o{ sessions : memiliki
  sessions ||--o{ deck_slides : berisi
  sessions ||--o| deck_reviews : diperiksa
  sessions ||--o{ recordings : direkam
  recordings ||--o| transcripts : ditranskrip
  sessions ||--o{ slide_events : mencatat
  sessions ||--o| presentation_analyses : dianalisis
  sessions ||--o{ qa_turns : tanya_jawab
  qa_turns ||--o| recordings : jawaban
  qa_turns ||--o{ qa_turns : lanjutan
  sessions ||--o{ aspect_scores : dinilai
  sessions ||--o| reports : dilaporkan
  profiles ||--o{ api_usage : memakai
```

## 3. Aturan integritas

- Semua tabel turunan sesi: `ON DELETE CASCADE` dari `sessions`; `sessions` CASCADE dari `profiles`; `profiles` CASCADE dari `auth.users`. **Hard delete**, bukan soft delete, karena hak hapus UU PDP dan tidak ada kebutuhan audit bisnis.
- File Storage tidak ikut cascade → endpoint hapus sesi/akun menghapus objek Storage **sebelum** menghapus baris; cron harian membersihkan objek yatim.
- Enum Postgres untuk status/kind; teks bebas dibatasi `CHECK (char_length(x) <= n)`.
- `aspect_scores.score BETWEEN 0 AND 100`; `weight BETWEEN 0 AND 1`.
- `api_usage` tidak di-cascade dari sesi (`ON DELETE SET NULL`) untuk pemantauan biaya, tanpa konten.

## 4. Data sensitif & retensi

| Data | Klasifikasi | Penyimpanan | Retensi |
|---|---|---|---|
| Email | PII | `auth.users` (Supabase) | sampai akun dihapus |
| display_name, institution | PII | `profiles` | sampai akun dihapus |
| File PDF deck | Rahasia (materi penelitian) | **tidak disimpan** (hanya di browser) | – |
| Teks deck per slide | Rahasia | `deck_slides.text` | di-null-kan saat sesi `completed`/`abandoned` |
| Audio | PII + rahasia (biometrik suara berpotensi) | Storage privat | dihapus segera setelah transkripsi; yatim maks. 24 jam |
| Transkrip & kutipan bukti | PII + rahasia | `transcripts`, `qa_turns`, `aspect_scores.evidence` | sampai user menghapus sesi/akun |
| Metadata biaya | Non-PII | `api_usage` | 12 bulan |
Enkripsi at rest: bawaan Supabase (disk). Tidak ada enkripsi kolom tambahan di MVP; [RISIKO] dicatat di `03-keamanan-dan-privasi/keamanan-dan-privasi-data.md`.

## 5. Kepemilikan data & RLS

- Setiap baris milik `user_id = auth.uid()`. Tidak ada peran admin di aplikasi.
- **RLS aktif di semua tabel**. Kebijakan untuk `authenticated`:
  - `SELECT` dan `DELETE` hanya jika `user_id = auth.uid()` (untuk `profiles`: `id = auth.uid()`).
  - `UPDATE` hanya `profiles` kolom `display_name`, `institution`, `study_program` (column privileges).
  - **Tidak ada `INSERT`/`UPDATE` langsung** dari client ke tabel sesi/hasil: semua tulis lewat route handler memakai *service role* setelah cek kepemilikan. Mencegah user memalsukan skor lewat anon key.
  - `api_usage`, `idempotency_keys`: tidak ada akses `authenticated`.
- [RISIKO] Service role melewati RLS → setiap query server **wajib** memfilter `user_id`; helper `getOwnedSession(userId, sessionId)` dipakai di semua handler sesi; diuji Prompt 4C.
- Storage bucket `audio` privat, tanpa policy `authenticated`; upload hanya via `createSignedUploadUrl` dari server (path ditentukan server).

## 6. State machine `sessions.status`

```mermaid
stateDiagram-v2
  [*] --> draft: POST /sessions
  draft --> deck_checked: POST /deck (sukses)
  deck_checked --> draft: ganti deck
  deck_checked --> analyzing_presentation: POST /presentation
  analyzing_presentation --> qa_in_progress: transkrip + metrik + pertanyaan siap
  qa_in_progress --> qa_in_progress: POST /qa/turns
  qa_in_progress --> scoring: pertanyaan target tercapai / user akhiri
  scoring --> completed: POST /report sukses
  analyzing_presentation --> failed: error STT/LLM
  scoring --> failed: error
  failed --> analyzing_presentation: retry (failed_stage=presentation)
  failed --> scoring: retry (failed_stage=report)
  draft --> abandoned: tidak aktif 24 jam (cron)
  deck_checked --> abandoned
  qa_in_progress --> abandoned
  completed --> [*]
  abandoned --> [*]
```

Transisi divalidasi di `lib/sessions/transition.ts` (tabel transisi eksplisit); transisi di luar tabel → 409. Update status memakai `UPDATE ... WHERE id=$1 AND status=$expected` (optimistic) untuk mencegah dua request bersamaan.

## 7. Migration & seed

1. `0001_extensions_enums.sql` — `pgcrypto`, `pg_cron`, semua enum.
2. `0002_core_tables.sql` — profiles, consents, sessions, deck_slides, deck_reviews.
3. `0003_recording_tables.sql` — recordings, transcripts, slide_events, presentation_analyses.
4. `0004_qa_scoring.sql` — qa_turns, aspect_scores, reports.
5. `0005_ops.sql` — api_usage, idempotency_keys, trigger `set_updated_at`, trigger `handle_new_user` (buat profil).
6. `0006_rls.sql` — enable RLS + policies + column grants.
7. `0007_functions.sql` — `create_session_with_quota()` (advisory lock per user, hitung sesi 24 jam terakhir), view `v_aspect_history`.

**Seed (dev saja)** `supabase/seed.sql`: 2 user (`rina@test.local`, `bima@test.local`), 1 akun demo (`demo@test.local`, `is_demo=true`), 3 sesi `completed` dengan skor berbeda untuk grafik, 1 sesi `qa_in_progress`. **Tidak pernah dijalankan di production.**

## 8. Review skema (Prompt 3C)

| Prioritas | Temuan | Perbaikan |
|---|---|---|
| Tinggi | Race kuota: dua `POST /sessions` bersamaan bisa melewati kuota | `create_session_with_quota()` dengan `pg_advisory_xact_lock(hashtext(user_id))` |
| Tinggi | Race giliran: double click "Selesai jawab" → dua evaluasi & biaya ganda | `Idempotency-Key` + unique `(session_id, seq)` + transisi `turn_status` optimistic |
| Tinggi | IDOR via service role | `getOwnedSession` wajib + test otorisasi |
| Sedang | N+1 saat menampilkan laporan (aspek, giliran, bukti) | satu endpoint `GET /sessions/{id}/report` dengan query paralel per tabel, bukan per giliran |
| Sedang | Grafik statistik scan seluruh `aspect_scores` | index `(user_id, aspect_id, created_at)` + view |
| Sedang | Mass assignment pada `PATCH /me` | zod `.strict()` hanya 3 field |
| Rendah | Enum sulit diubah di Postgres | tema/role/aspek disimpan `text` + validasi zod dari `modul-penilaian/`, enum hanya untuk status internal |
| Rendah | Migration enum tidak bisa di-rollback mudah | tambah nilai enum di migration terpisah; jangan hapus nilai |

## 9. Pemetaan user story → entitas

| User story | Entitas |
|---|---|
| US-01 | profiles, consents |
| US-02 | sessions |
| US-03 | deck_slides, deck_reviews |
| US-04 | recordings, transcripts, slide_events, presentation_analyses |
| US-05 | qa_turns, recordings, transcripts |
| US-06 | aspect_scores, reports |
| US-07 | aspect_scores (view `v_aspect_history`), sessions |
| US-08 | semua (cascade) + Storage |
| US-09 | profiles.is_demo, daily_session_quota |
