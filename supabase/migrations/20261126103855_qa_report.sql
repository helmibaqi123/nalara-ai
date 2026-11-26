create type public.turn_status as enum ('asked', 'answered', 'evaluated', 'failed');
create type public.aspect_group as enum ('tanya_jawab', 'penyampaian', 'slide');

create table public.qa_turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid not null,
  seq smallint not null check (seq >= 1),
  parent_turn_id uuid references public.qa_turns (id) on delete cascade,
  question_text text not null check (char_length(question_text) between 1 and 1000),
  slide_nos jsonb not null default '[]',
  is_challenge boolean not null default false,
  status public.turn_status not null default 'asked',
  answer_text text,
  silence_before_ms int check (silence_before_ms >= 0),
  evaluation jsonb,
  llm_meta jsonb,
  asked_at timestamptz not null default now(),
  answered_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (session_id, seq),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index qa_turns_session_user_idx on public.qa_turns (session_id, user_id);
create index qa_turns_parent_idx on public.qa_turns (parent_turn_id);

alter table public.recordings
  add constraint recordings_qa_turn_fk foreign key (qa_turn_id) references public.qa_turns (id) on delete cascade,
  add constraint recordings_answer_has_turn check ((kind = 'answer') = (qa_turn_id is not null));
create index recordings_qa_turn_idx on public.recordings (qa_turn_id);

create table public.aspect_scores (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid not null,
  aspect_id text not null check (char_length(aspect_id) <= 40),
  aspect_group public.aspect_group not null,
  score numeric(5, 2) check (score between 0 and 100),
  weight numeric(5, 4) not null check (weight between 0 and 1),
  is_estimate boolean not null default false,
  evidence jsonb not null default '[]',
  created_at timestamptz not null default now(),
  unique (session_id, aspect_id),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index aspect_scores_session_user_idx on public.aspect_scores (session_id, user_id);

create table public.reports (
  session_id uuid primary key,
  user_id uuid not null,
  total_score numeric(5, 2) not null check (total_score between 0 and 100),
  summary text,
  advice jsonb not null default '[]',
  weight_basis jsonb not null,
  scoring_version text not null,
  llm_meta jsonb,
  created_at timestamptz not null default now(),
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);
create index reports_session_user_idx on public.reports (session_id, user_id);

-- pencatatan pemakaian; tidak ikut terhapus bersama sesi agar kuota tidak bisa diakali
create table public.api_usage (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null,
  session_id uuid references public.sessions (id) on delete set null,
  kind text not null check (kind in ('llm', 'stt', 'session')),
  provider text,
  model text,
  prompt_id text,
  tokens_in int,
  tokens_out int,
  audio_seconds numeric,
  latency_ms int,
  status text not null default 'ok' check (status in ('ok', 'error')),
  created_at timestamptz not null default now()
);
create index api_usage_user_kind_created_idx on public.api_usage (user_id, kind, created_at);
create index api_usage_session_idx on public.api_usage (session_id);

create table public.idempotency_keys (
  user_id uuid not null references public.profiles (id) on delete cascade,
  key uuid not null,
  endpoint text not null,
  request_hash text not null,
  response_status int,
  response_body jsonb,
  locked_until timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, key)
);

create trigger qa_turns_updated_at before update on public.qa_turns
  for each row execute function public.set_updated_at();

alter table public.qa_turns enable row level security;
alter table public.aspect_scores enable row level security;
alter table public.reports enable row level security;
alter table public.api_usage enable row level security;
alter table public.idempotency_keys enable row level security;
