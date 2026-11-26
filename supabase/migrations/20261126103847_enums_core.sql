create type public.consent_kind as enum ('age_18', 'data_processing');
create type public.session_status as enum ('draft', 'deck_checked', 'analyzing_presentation', 'qa_in_progress', 'scoring', 'completed', 'failed', 'abandoned');

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 120),
  daily_session_quota smallint not null default 3 check (daily_session_quota >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind public.consent_kind not null,
  version text not null check (char_length(version) between 1 and 40),
  accepted_at timestamptz not null default now(),
  unique (user_id, kind, version)
);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.session_status not null default 'draft',
  failed_stage text check (failed_stage in ('deck', 'presentation', 'qa', 'report')),
  event_type_id text not null check (char_length(event_type_id) <= 40),
  role_id text not null check (char_length(role_id) <= 40),
  theme_id text not null check (char_length(theme_id) <= 40),
  target_duration_sec int not null check (target_duration_sec between 60 and 900 and target_duration_sec % 60 = 0),
  content_version text not null check (char_length(content_version) <= 40),
  deck_file_hash text check (deck_file_hash ~ '^[a-f0-9]{64}$'),
  deck_slide_count smallint check (deck_slide_count between 1 and 40),
  deck_override boolean not null default false,
  qa_question_target smallint not null check (qa_question_target between 3 and 4),
  presentation_duration_ms int check (presentation_duration_ms >= 0),
  total_score numeric(5, 2) check (total_score between 0 and 100),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- dipakai foreign key gabungan: baris turunan tidak bisa menempel ke sesi milik pengguna lain
  unique (id, user_id)
);
create index sessions_user_created_idx on public.sessions (user_id, created_at desc);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger sessions_updated_at before update on public.sessions
  for each row execute function public.set_updated_at();

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 120))
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.consents enable row level security;
alter table public.sessions enable row level security;
