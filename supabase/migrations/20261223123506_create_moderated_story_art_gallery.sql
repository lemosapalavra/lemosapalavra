create schema if not exists art_gallery;
revoke all on schema art_gallery from public, anon;
grant usage on schema art_gallery to authenticated;
create table art_gallery.paintings (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 story_no integer not null check(story_no between 1 and 100),
 image text not null check(length(image) <= 450000 and image ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]+={0,2}$'),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),
 approved_at timestamptz,
 unique(owner_id,story_no)
);
create table art_gallery.ratings (
 painting_id uuid references art_gallery.paintings(id) on delete cascade,
 voter_id uuid default auth.uid() references auth.users(id) on delete cascade,
 stars integer not null check(stars between 1 and 5),
 primary key(painting_id,voter_id)
);
create index paintings_gallery_status_idx on art_gallery.paintings(status,created_at desc);
create index gallery_vote_user_idx on art_gallery.ratings(voter_id);
alter table art_gallery.paintings enable row level security;
alter table art_gallery.ratings enable row level security;
revoke all on all tables in schema art_gallery from public,anon,authenticated;
grant select,delete on art_gallery.paintings to authenticated;
grant insert(story_no,image),update(status,approved_at) on art_gallery.paintings to authenticated;
grant select on art_gallery.ratings to authenticated;
grant insert(painting_id,stars),update(stars) on art_gallery.ratings to authenticated;
create policy gallery_read on art_gallery.paintings for select to authenticated using ((select auth.uid()) is not null and (status='approved' or owner_id=(select auth.uid()) or (select public.is_admin(auth.uid()))));
create policy gallery_submit on art_gallery.paintings for insert to authenticated with check(owner_id=(select auth.uid()) and status='pending' and approved_at is null);
create policy gallery_remove on art_gallery.paintings for delete to authenticated using(owner_id=(select auth.uid()));
create policy gallery_review on art_gallery.paintings for update to authenticated using((select public.is_admin(auth.uid()))) with check((select public.is_admin(auth.uid())));
create policy rating_read on art_gallery.ratings for select to authenticated using ((select auth.uid()) is not null and exists(select 1 from art_gallery.paintings p where p.id=painting_id));
create policy rating_insert on art_gallery.ratings for insert to authenticated with check(voter_id=(select auth.uid()) and exists(select 1 from art_gallery.paintings p where p.id=painting_id and p.status='approved' and p.owner_id<>(select auth.uid())));
create policy rating_update on art_gallery.ratings for update to authenticated using(voter_id=(select auth.uid())) with check(voter_id=(select auth.uid()) and exists(select 1 from art_gallery.paintings p where p.id=painting_id and p.status='approved' and p.owner_id<>(select auth.uid())));
create function public.gallery_list(p_mode text default 'public',p_offset integer default 0)
returns table(id uuid,story_no integer,image text,status text,created_at timestamptz,approved_at timestamptz,mine boolean,average numeric,votes bigint,my_rating integer)
language sql stable security invoker set search_path='' as $$
 select p.id,p.story_no,p.image,p.status,p.created_at,p.approved_at,p.owner_id=auth.uid(),
 round(avg(r.stars),1),count(r.stars),max(r.stars) filter(where r.voter_id=auth.uid())
 from art_gallery.paintings p left join art_gallery.ratings r on r.painting_id=p.id
 where auth.uid() is not null and ((p_mode='public' and p.status='approved') or (p_mode='mine' and p.owner_id=auth.uid()) or (p_mode='admin' and public.is_admin(auth.uid())))
 group by p.id order by case when p_mode='admin' and p.status='pending' then 0 else 1 end,coalesce(p.approved_at,p.created_at) desc,p.id
 limit 12 offset greatest(p_offset,0)
$$;
create function public.gallery_submit(p_story integer,p_image text) returns void language sql security invoker set search_path='' as $$
 insert into art_gallery.paintings(story_no,image) values(p_story,p_image)
$$;
create function public.gallery_remove(p_id uuid) returns boolean language sql security invoker set search_path='' as $$
 with removed as (delete from art_gallery.paintings where id=p_id and owner_id=auth.uid() returning id) select exists(select 1 from removed)
$$;
create function public.gallery_rate(p_id uuid,p_stars integer) returns void language sql security invoker set search_path='' as $$
 insert into art_gallery.ratings(painting_id,stars) values(p_id,p_stars) on conflict(painting_id,voter_id) do update set stars=excluded.stars
$$;
create function public.gallery_review(p_id uuid,p_status text) returns boolean language sql security invoker set search_path='' as $$
 with changed as (update art_gallery.paintings set status=p_status,approved_at=case when p_status='approved' then now() else null end where id=p_id and public.is_admin(auth.uid()) and p_status in ('approved','rejected') returning id) select exists(select 1 from changed)
$$;
revoke all on function public.gallery_list(text,integer),public.gallery_submit(integer,text),public.gallery_remove(uuid),public.gallery_rate(uuid,integer),public.gallery_review(uuid,text) from public,anon;
grant execute on function public.gallery_list(text,integer),public.gallery_submit(integer,text),public.gallery_remove(uuid),public.gallery_rate(uuid,integer),public.gallery_review(uuid,text) to authenticated;
