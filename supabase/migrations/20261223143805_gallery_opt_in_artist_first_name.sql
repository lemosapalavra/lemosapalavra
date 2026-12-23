-- Public artist attribution is opt-in per painting; existing submissions remain anonymous.
create table art_gallery.artist_names (
 painting_id uuid primary key references art_gallery.paintings(id) on delete cascade,
 first_name text not null check(first_name ~ '^[[:alpha:]][[:alpha:]''-]{0,29}$')
);
alter table art_gallery.artist_names enable row level security;
revoke all on art_gallery.artist_names from public,anon,authenticated;
grant select,insert( painting_id,first_name),update(first_name),delete on art_gallery.artist_names to authenticated;
create policy artist_name_read on art_gallery.artist_names for select to authenticated using (
 (select auth.uid()) is not null and exists(select 1 from art_gallery.paintings p where p.id=painting_id)
);
create policy artist_name_insert on art_gallery.artist_names for insert to authenticated with check (
 exists(select 1 from art_gallery.paintings p where p.id=painting_id and p.owner_id=(select auth.uid()))
);
create policy artist_name_update on art_gallery.artist_names for update to authenticated using (
 exists(select 1 from art_gallery.paintings p where p.id=painting_id and p.owner_id=(select auth.uid()))
) with check (
 exists(select 1 from art_gallery.paintings p where p.id=painting_id and p.owner_id=(select auth.uid()))
);
create policy artist_name_delete on art_gallery.artist_names for delete to authenticated using (
 exists(select 1 from art_gallery.paintings p where p.id=painting_id and p.owner_id=(select auth.uid()))
);
create function public.gallery_set_artist_name(p_id uuid,p_name text) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from art_gallery.paintings where id=p_id and owner_id=auth.uid()) then return false;end if;
 if p_name is null then delete from art_gallery.artist_names where painting_id=p_id;
 else insert into art_gallery.artist_names(painting_id,first_name) values(p_id,p_name)
 on conflict(painting_id) do update set first_name=excluded.first_name;
 end if;
 return true;
end $$;
create function public.gallery_submit_named(p_story integer,p_image text,p_name text default null) returns void
language plpgsql security invoker set search_path='' as $$
declare pid uuid;
begin
 insert into art_gallery.paintings(story_no,image) values(p_story,p_image) returning id into pid;
 if p_name is not null then
  if not public.gallery_set_artist_name(pid,p_name) then raise exception 'Nome não autorizado';end if;
 end if;
end $$;
create function public.gallery_list_named(p_mode text default 'public',p_offset integer default 0)
returns table(id uuid,story_no integer,image text,status text,created_at timestamptz,approved_at timestamptz,mine boolean,average numeric,votes bigint,my_rating integer,artist_name text)
language sql stable security invoker set search_path='' as $$
 select g.*,(select n.first_name from art_gallery.artist_names n where n.painting_id=g.id)
 from public.gallery_list(p_mode,p_offset) g
$$;
revoke all on function public.gallery_set_artist_name(uuid,text),public.gallery_submit_named(integer,text,text),public.gallery_list_named(text,integer) from public,anon;
grant execute on function public.gallery_set_artist_name(uuid,text),public.gallery_submit_named(integer,text,text),public.gallery_list_named(text,integer) to authenticated;