-- Latihan: percobaan ulang menunjuk percobaan pertama; nama latihan disimpan pada percobaan pertama.
alter table public.sessions
  add column repeat_of uuid,
  add column title text check (char_length(title) between 1 and 80);

alter table public.sessions
  -- kunci gabungan: percobaan tidak bisa menempel ke latihan milik pengguna lain; hapus latihan = hapus semua percobaan
  add constraint sessions_repeat_of_fk
    foreign key (repeat_of, user_id) references public.sessions (id, user_id) on delete cascade,
  add constraint sessions_repeat_not_self check (repeat_of is null or repeat_of <> id);

create index sessions_repeat_of_idx on public.sessions (repeat_of, user_id);
