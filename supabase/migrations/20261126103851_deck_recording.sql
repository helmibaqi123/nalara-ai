create type public.job_status as enum ('pending', 'done', 'failed');
create type public.relevance_level as enum ('sesuai', 'sebagian', 'tidak');
create type public.recording_kind as enum ('presentation', 'answer');
create type public.recording_status as enum ('pending_upload', 'uploaded', 'transcribed', 'deleted', 'failed');

create table public.deck_slides (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid not null,
  slide_no smallint not null check (slide_no between 1 and 40),
  title text check (char_length(title) <= 300),
  text text check (char_length(text) <= 5000),
  word_count int not null default 0 check (word_count >= 0),
  min_font_size_pt numeric(5, 1) check (min_font_size_pt > 0),
  numbers jsonb not null default '[]',
  flags jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (session_id, slide_no),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index deck_slides_session_user_idx on public.deck_slides (session_id, user_id);

create table public.deck_reviews (
  session_id uuid primary key,
  user_id uuid not null,
  status public.job_status not null default 'pending',
  relevance public.relevance_level,
  relevance_reason text,
  structure_items jsonb,
  llm_meta jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index deck_reviews_session_user_idx on public.deck_reviews (session_id, user_id);

create table public.recordings (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid not null,
  kind public.recording_kind not null,
  qa_turn_id uuid,
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav')),
  duration_ms int check (duration_ms between 0 and 1080000),
  size_bytes int check (size_bytes between 1 and 26214400),
  status public.recording_status not null default 'pending_upload',
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index recordings_session_user_idx on public.recordings (session_id, user_id);

create table public.transcripts (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid not null unique references public.recordings (id) on delete cascade,
  session_id uuid not null,
  user_id uuid not null,
  text text not null,
  words jsonb not null default '[]',
  stt_meta jsonb,
  created_at timestamptz not null default now(),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index transcripts_session_user_idx on public.transcripts (session_id, user_id);

create table public.slide_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid not null,
  seq smallint not null check (seq >= 0),
  slide_no smallint not null check (slide_no between 1 and 40),
  offset_ms int not null check (offset_ms >= 0),
  created_at timestamptz not null default now(),
  unique (session_id, seq),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index slide_events_session_user_idx on public.slide_events (session_id, user_id);

create table public.presentation_analyses (
  session_id uuid primary key,
  user_id uuid not null,
  metrics jsonb not null,
  language_findings jsonb,
  coverage_findings jsonb,
  speech_structure jsonb,
  analysis_version text not null,
  llm_meta jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index presentation_analyses_session_user_idx on public.presentation_analyses (session_id, user_id);

create trigger deck_reviews_updated_at before update on public.deck_reviews
  for each row execute function public.set_updated_at();
create trigger recordings_updated_at before update on public.recordings
  for each row execute function public.set_updated_at();
create trigger presentation_analyses_updated_at before update on public.presentation_analyses
  for each row execute function public.set_updated_at();

alter table public.deck_slides enable row level security;
alter table public.deck_reviews enable row level security;
alter table public.recordings enable row level security;
alter table public.transcripts enable row level security;
alter table public.slide_events enable row level security;
alter table public.presentation_analyses enable row level security;
