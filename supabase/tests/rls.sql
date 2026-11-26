-- Uji kepemilikan data (AC-20) dan kuota. Jalankan di Supabase Dashboard -> SQL Editor.
-- SENGAJA selalu berakhir dengan ERROR "HASIL UJI (dibatalkan)": error itu membatalkan semua
-- perubahan, termasuk pengguna uji. Dashboard mungkin memberi peringatan sebelum menjalankan.
-- Lulus jika pesan tidak mengandung kata "salah" dan angkanya sesuai yang tertulis.
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  sa uuid;
  sb uuid;
  n int;
  results text := '';
begin
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data)
  values
    (a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'uji-a@example.invalid', '{"full_name":"Uji A"}'),
    (b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'uji-b@example.invalid', '{"full_name":"Uji B"}');

  select count(*) into n from public.profiles where id in (a, b);
  results := results || format('profil otomatis=%s (harus 2); ', n);

  select id into sa from public.create_session_with_quota(a, 'kelas', 'dosen', 'teknik', 600, 'uji', 3::smallint);
  select id into sb from public.create_session_with_quota(b, 'kelas', 'dosen', 'teknik', 600, 'uji', 3::smallint);
  insert into public.aspect_scores (session_id, user_id, aspect_id, aspect_group, score, weight)
  values (sa, a, 'waktu_proporsi', 'penyampaian', 50, 0.1), (sb, b, 'waktu_proporsi', 'penyampaian', 50, 0.1);

  perform public.create_session_with_quota(a, 'kelas', 'dosen', 'teknik', 600, 'uji', 3::smallint);
  perform public.create_session_with_quota(a, 'kelas', 'dosen', 'teknik', 600, 'uji', 3::smallint);
  begin
    perform public.create_session_with_quota(a, 'kelas', 'dosen', 'teknik', 600, 'uji', 3::smallint);
    results := results || 'sesi ke-4=LOLOS (salah); ';
  exception when others then
    results := results || format('sesi ke-4=%s; ', sqlerrm);
  end;

  begin
    insert into public.deck_slides (session_id, user_id, slide_no) values (sb, a, 1);
    results := results || 'tempel ke sesi B=LOLOS (salah); ';
  exception when foreign_key_violation then
    results := results || 'tempel ke sesi B=ditolak; ';
  end;

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from public.sessions where user_id = b;
  results := results || format('A membaca sesi B=%s (harus 0); ', n);
  select count(*) into n from public.sessions;
  results := results || format('A membaca sesinya=%s (harus 3); ', n);
  select count(*) into n from public.aspect_scores;
  results := results || format('A membaca skor=%s (harus 1); ', n);
  select count(*) into n from public.profiles;
  results := results || format('A membaca profil=%s (harus 1); ', n);

  begin
    update public.aspect_scores set score = 100;
    results := results || 'A mengubah skor=LOLOS (salah); ';
  exception when insufficient_privilege then results := results || 'A mengubah skor=ditolak; '; end;
  begin
    perform public.create_session_with_quota(a, 'kelas', 'dosen', 'teknik', 600, 'uji', 3::smallint);
    results := results || 'A memanggil fungsi kuota=LOLOS (salah); ';
  exception when insufficient_privilege then results := results || 'A memanggil fungsi kuota=ditolak; '; end;
  begin
    select count(*) into n from public.api_usage;
    results := results || 'A membaca api_usage=LOLOS (salah); ';
  exception when insufficient_privilege then results := results || 'A membaca api_usage=ditolak; '; end;

  reset role;
  set local role anon;
  begin
    select count(*) into n from public.sessions;
    results := results || 'tanpa login membaca=LOLOS (salah); ';
  exception when insufficient_privilege then results := results || 'tanpa login membaca=ditolak; '; end;
  reset role;

  raise exception 'HASIL UJI (dibatalkan): %', results;
end $$;
