create function public.create_session_with_quota(
  p_user_id uuid,
  p_event_type_id text,
  p_role_id text,
  p_theme_id text,
  p_target_duration_sec int,
  p_content_version text,
  p_qa_question_target smallint
) returns public.sessions
language plpgsql security invoker set search_path = '' as $$
declare
  v_quota smallint;
  v_used int;
  v_session public.sessions;
begin
  -- satu pembuatan sesi per pengguna pada satu waktu, agar kuota tidak bisa dilewati
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select daily_session_quota into v_quota from public.profiles where id = p_user_id;
  if not found then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  select count(*) into v_used from public.api_usage
  where user_id = p_user_id and kind = 'session' and created_at > now() - interval '24 hours';
  if v_used >= v_quota then
    raise exception 'QUOTA_EXCEEDED';
  end if;

  insert into public.sessions (user_id, event_type_id, role_id, theme_id, target_duration_sec, content_version, qa_question_target)
  values (p_user_id, p_event_type_id, p_role_id, p_theme_id, p_target_duration_sec, p_content_version, p_qa_question_target)
  returning * into v_session;

  insert into public.api_usage (user_id, session_id, kind) values (p_user_id, v_session.id, 'session');
  return v_session;
end $$;

revoke execute on function public.create_session_with_quota(uuid, text, text, text, int, text, smallint) from public, anon, authenticated;
grant execute on function public.create_session_with_quota(uuid, text, text, text, int, text, smallint) to service_role;
