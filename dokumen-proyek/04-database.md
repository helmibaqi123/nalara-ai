# Struktur Database — AI Penguji

> Supabase Postgres. Migration SQL di `supabase/migrations`. Konvensi: `snake_case`, PK `uuid`, waktu `timestamptz`, `created_at`/`updated_at`. Data pengguna selalu punya `user_id`.

## 1. Tabel

### `profiles` (1:1 `auth.users`)
`id` (FK auth.users, cascade) · `display_name` text (dari Google) · `daily_session_quota` smallint default 3

### `consents`
`id` · `user_id` · `kind` enum(`age_18`,`data_processing`) · `version` · `accepted_at` · unique(`user_id`,`kind`,`version`)

### `sessions`
| Kolom | Tipe | Catatan |
|---|---|---|
| id, user_id | uuid | |
| status | enum | lihat §3 |
| failed_stage | text null | `deck`/`presentation`/`qa`/`report` |
| event_type_id, role_id, theme_id | text | divalidasi zod terhadap `modul-penilaian/` |
| target_duration_sec | int | CHECK 60–900, kelipatan 60 |
| content_version | text | versi modul saat sesi dibuat |
| deck_file_hash | text null | SHA-256 |
| deck_slide_count | smallint null | CHECK 1–40 |
| deck_override | boolean | default false |
| qa_question_target | smallint | 3–4, dari role |
| presentation_duration_ms | int null | |
| total_score | numeric(5,2) null | |
| completed_at | timestamptz null | |

Index: (`user_id`, `created_at` desc).

### `deck_slides`
`session_id` · `user_id` · `slide_no` · `title` · `text` (**sensitif**, di-null-kan saat sesi selesai) · `word_count` · `min_font_size_pt` numeric (sudah dinormalkan) · `numbers` jsonb · `flags` jsonb · unique(`session_id`,`slide_no`)

### `deck_reviews` (1:1)
`session_id` PK · `user_id` · `status` enum(`pending`,`done`,`failed`) · `relevance` enum(`sesuai`,`sebagian`,`tidak`) · `relevance_reason` · `structure_items` jsonb · `llm_meta` jsonb

### `recordings`
`id` · `session_id` · `user_id` · `kind` enum(`presentation`,`answer`) · `qa_turn_id` null · `storage_path` (`audio/{user_id}/{session_id}/{id}.{ext}`) · `mime_type` · `duration_ms` CHECK ≤ 1.080.000 · `size_bytes` CHECK ≤ 25 MB · `status` enum(`pending_upload`,`uploaded`,`transcribed`,`deleted`,`failed`) · `deleted_at`

### `transcripts`
`id` · `recording_id` unique · `session_id` · `user_id` · `text` (**sensitif**) · `words` jsonb `[{w,start_ms,end_ms}]` · `stt_meta` jsonb

### `slide_events`
`session_id` · `user_id` · `seq` unique per sesi · `slide_no` · `offset_ms` (≥ 0, monoton naik)

### `presentation_analyses` (1:1)
`session_id` PK · `user_id` · `metrics` jsonb (durasi total dan per slide, `speech_from_slide_ratio` per slide, penambal, wpm sebagai info, angka berbeda, dan `question_plan`: rencana pertanyaan utama; giliran `qa_turns` dibuat satu per satu) · `language_findings` jsonb (null = gagal dinilai) · `coverage_findings` jsonb (null = gagal dinilai) · `speech_structure` jsonb · `analysis_version` · `llm_meta`

### `qa_turns`
`id` · `session_id` · `user_id` · `seq` unique per sesi · `parent_turn_id` null · `question_text` · `slide_nos` jsonb · `is_challenge` boolean · `status` enum(`asked`,`answered`,`evaluated`,`failed`) · `answer_text` null · `silence_before_ms` null · `evaluation` jsonb (`{no_substance, items: {butir: {value, evidence, valid}}, followup_needed, followup_question, better_answer_example}`) · `llm_meta` · `asked_at` · `answered_at`

`answered` = sudah ditranskripsi, menunggu penilaian. Saat laporan jadi, `deck_slides.text` dan `title` dikosongkan.

### `aspect_scores`
`session_id` · `user_id` · `aspect_id` · `aspect_group` enum(`tanya_jawab`,`penyampaian`,`slide`) · `score` numeric(5,2) null (null = gagal diukur) · `weight` numeric(5,4) · `is_estimate` · `evidence` jsonb `[{type, text, at_ms?, slide_no?}]` · unique(`session_id`,`aspect_id`)

### `reports` (1:1)
`session_id` PK · `user_id` · `total_score` · `summary` · `advice` jsonb · `weight_basis` jsonb (label dan sumber bobot saat dihitung) · `scoring_version` · `llm_meta`

### `api_usage`
`id` · `user_id` null · `session_id` null · `kind` (`llm`/`stt`/`session`; baris `session` dipakai menghitung kuota, tetap ada walau sesi dihapus) · `provider` · `model` · `prompt_id` · `tokens_in` · `tokens_out` · `audio_seconds` · `latency_ms` · `status` · `created_at`

### `idempotency_keys`
`user_id` + `key` (PK) · `endpoint` · `request_hash` · `response_status` · `response_body` jsonb · `locked_until` · `created_at`

## 2. Akses dan RLS
- RLS aktif di **semua** tabel; hak akses diberikan eksplisit (Data API tidak memberi akses otomatis).
- Tabel turunan memakai foreign key gabungan (`session_id`, `user_id`) sehingga barisnya tidak bisa menempel ke sesi milik orang lain.
- Uji: `supabase/tests/rls.sql`.
- `authenticated`: hanya `SELECT` baris miliknya (`user_id = auth.uid()`; `profiles`: `id = auth.uid()`).
- Semua `INSERT`/`UPDATE`/`DELETE` lewat server (secret key) setelah cek kepemilikan. Tujuannya pengguna tidak bisa memalsukan skor.
- `api_usage`, `idempotency_keys`: tanpa akses `authenticated`.
- Secret key melewati RLS → **setiap query server wajib memfilter `user_id`** (`getOwnedSession`).
- Bucket `audio` privat; upload hanya lewat signed upload URL dari server.
- Semua turunan sesi `ON DELETE CASCADE`; `api_usage` `SET NULL`. File storage dihapus oleh endpoint sebelum baris dihapus.

## 3. Status sesi
```
draft → deck_checked → analyzing_presentation → qa_in_progress → scoring → completed
```
`deck_checked → draft` (ganti deck) · gagal → `failed` (+`failed_stage`, bisa diulang) · berhenti sebelum tanya jawab dan tidak aktif 24 jam, atau tanya jawab/penilaian tidak aktif 7 hari → `abandoned` (isi dikosongkan oleh cron harian, `lib/cleanup.ts`).
Transisi dicek kode; update memakai `WHERE id = $1 AND status = $expected`.

## 4. Migration
Sudah diterapkan 26 Nov ke proyek `seventx`; file di `supabase/migrations/` berawalan waktu.
1. `0001_enums_core.sql` — enum, profiles, consents, sessions, trigger buat profil
2. `0002_deck_recording.sql` — deck_slides, deck_reviews, recordings, transcripts, slide_events, presentation_analyses
3. `0003_qa_report.sql` — qa_turns, aspect_scores, reports, api_usage, idempotency_keys
4. `0004_rls_storage.sql` — RLS, policy, bucket `audio`
5. `0005_functions.sql` — `create_session_with_quota()` (advisory lock per pengguna)

6. `20261126182809_repeat_and_title.sql` (27 Nov, disetujui) pada `sessions`:
   - `repeat_of uuid null` — percobaan pertama latihan; foreign key gabungan (`repeat_of`, `user_id`) → `sessions(id, user_id)` `ON DELETE CASCADE`, sehingga menghapus latihan menghapus semua percobaannya dan tidak bisa menempel ke milik orang lain;
   - `title text null` (≤ 80) — nama latihan, disimpan pada percobaan pertama.

## 5. Retensi
| Data | Disimpan sampai |
|---|---|
| File PDF | tidak pernah disimpan |
| Teks slide | laporan jadi atau sesi ditinggalkan |
| Nama latihan (`sessions.title`) | pengguna menghapus latihan/akun |
| Audio | segera dihapus setelah transkripsi (yang tertinggal disapu cron setelah 24 jam) |
| `idempotency_keys` | 24 jam |
| Transkrip, bukti | pengguna menghapus latihan/akun |
