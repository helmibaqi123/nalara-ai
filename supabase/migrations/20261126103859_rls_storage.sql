-- Hak akses eksplisit: pengguna hanya boleh membaca; semua penulisan lewat server (secret key).
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

grant select on
  public.profiles, public.consents, public.sessions, public.deck_slides, public.deck_reviews,
  public.recordings, public.transcripts, public.slide_events, public.presentation_analyses,
  public.qa_turns, public.aspect_scores, public.reports
to authenticated;

grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

create policy profiles_select_own on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy consents_select_own on public.consents for select to authenticated using (user_id = (select auth.uid()));
create policy sessions_select_own on public.sessions for select to authenticated using (user_id = (select auth.uid()));
create policy deck_slides_select_own on public.deck_slides for select to authenticated using (user_id = (select auth.uid()));
create policy deck_reviews_select_own on public.deck_reviews for select to authenticated using (user_id = (select auth.uid()));
create policy recordings_select_own on public.recordings for select to authenticated using (user_id = (select auth.uid()));
create policy transcripts_select_own on public.transcripts for select to authenticated using (user_id = (select auth.uid()));
create policy slide_events_select_own on public.slide_events for select to authenticated using (user_id = (select auth.uid()));
create policy presentation_analyses_select_own on public.presentation_analyses for select to authenticated using (user_id = (select auth.uid()));
create policy qa_turns_select_own on public.qa_turns for select to authenticated using (user_id = (select auth.uid()));
create policy aspect_scores_select_own on public.aspect_scores for select to authenticated using (user_id = (select auth.uid()));
create policy reports_select_own on public.reports for select to authenticated using (user_id = (select auth.uid()));
-- api_usage dan idempotency_keys sengaja tanpa policy: hanya server.

-- Bucket audio privat; unggah hanya lewat signed upload URL dari server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', false, 26214400, array['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav'])
on conflict (id) do nothing;
