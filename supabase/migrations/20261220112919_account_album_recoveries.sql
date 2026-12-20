create table public.album_recoveries (
  user_id uuid primary key references auth.users(id) on delete cascade,
  volume1_complete boolean not null default false,
  volume2_reserved integer not null default 0 check (volume2_reserved >= 0),
  recovered_at timestamptz not null default now()
);
alter table public.album_recoveries enable row level security;
revoke all on public.album_recoveries from public, anon, authenticated;
grant select on public.album_recoveries to authenticated;
create policy "Read own album recovery" on public.album_recoveries for select to authenticated using ((select auth.uid()) = user_id);
