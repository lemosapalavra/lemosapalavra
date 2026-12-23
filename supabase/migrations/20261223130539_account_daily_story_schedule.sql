create schema story_schedule;
revoke all on schema story_schedule from public,anon;
grant usage on schema story_schedule to authenticated;
create table story_schedule.accounts(
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 initialized_at timestamptz not null default now()
);
create table story_schedule.progress(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 story_index integer not null check(story_index between 0 and 99),
 seen_at timestamptz not null default now(),
 completed boolean not null default false,
 primary key(user_id,story_index)
);
create table story_schedule.days(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 day date not null,
 indices integer[] not null check(cardinality(indices)<=2),
 primary key(user_id,day)
);
alter table story_schedule.accounts enable row level security;
alter table story_schedule.progress enable row level security;
alter table story_schedule.days enable row level security;
revoke all on all tables in schema story_schedule from public,anon,authenticated;
grant select,insert on story_schedule.accounts,story_schedule.days to authenticated;
grant select,insert,update(completed) on story_schedule.progress to authenticated;
create policy account_own on story_schedule.accounts for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy progress_own on story_schedule.progress for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy days_own on story_schedule.days for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create function public.story_daily_plan(p_seen integer[] default '{}',p_completed integer[] default '{}',p_total integer default 10)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare u uuid:=auth.uid(); today date:=(now() at time zone 'America/Sao_Paulo')::date; daily integer[];
begin
 if u is null or p_total is null or p_total not between 1 and 100 then raise exception 'Acesso inválido'; end if;
 perform pg_advisory_xact_lock(hashtextextended('daily-story:'||u::text,0));
 insert into story_schedule.accounts(user_id) values(u) on conflict do nothing;
 if found then
  insert into story_schedule.progress(user_id,story_index,completed)
  select u,n,n=any(coalesce(p_completed,'{}')) from (select distinct unnest(coalesce(p_seen,'{}')||coalesce(p_completed,'{}')) n) old
  where n between 0 and p_total-1 on conflict do nothing;
 end if;
 select d.indices into daily from story_schedule.days d where d.user_id=u and d.day=today;
 if not found then
  select array(select n from generate_series(0,p_total-1) n where not exists(select 1 from story_schedule.progress p where p.user_id=u and p.story_index=n) order by n limit 2) into daily;
  insert into story_schedule.days(user_id,day,indices) values(u,today,daily);
 end if;
 return jsonb_build_object('day',today,'daily',daily,
 'seen',coalesce((select jsonb_agg(story_index order by story_index) from story_schedule.progress where user_id=u),'[]'::jsonb),
 'completed',coalesce((select jsonb_agg(story_index order by story_index) from story_schedule.progress where user_id=u and completed),'[]'::jsonb));
end $$;
create function public.story_daily_mark(p_index integer,p_completed boolean default false)
returns boolean language plpgsql security invoker set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or p_index is null or p_index not between 0 and 99 then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended('daily-story:'||u::text,0));
 if not exists(select 1 from story_schedule.days where user_id=u and p_index=any(indices)) and not exists(select 1 from story_schedule.progress where user_id=u and story_index=p_index) then return false; end if;
 insert into story_schedule.progress(user_id,story_index,completed) values(u,p_index,coalesce(p_completed,false))
 on conflict(user_id,story_index) do update set completed=story_schedule.progress.completed or excluded.completed;
 return true;
end $$;
revoke all on function public.story_daily_plan(integer[],integer[],integer),public.story_daily_mark(integer,boolean) from public,anon;
grant execute on function public.story_daily_plan(integer[],integer[],integer),public.story_daily_mark(integer,boolean) to authenticated;