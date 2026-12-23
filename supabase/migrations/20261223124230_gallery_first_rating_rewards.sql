create function art_gallery.reward_first_rating() returns trigger
language plpgsql security definer set search_path='' as $$
declare p_owner uuid; p_story integer;
begin
  if auth.uid() is null or new.voter_id <> auth.uid() then
    raise exception 'Avaliação não autorizada';
  end if;
  select owner_id,story_no into p_owner,p_story
  from art_gallery.paintings where id=new.painting_id and status='approved' for share;
  if p_owner is null or p_owner=new.voter_id then
    raise exception 'Pintura não elegível';
  end if;
  perform public.apply_coin_event(p_owner,'gallery:first-rating:story:'||p_story,1);
  insert into public.user_achievements(user_id,achievement_key)
  values (p_owner,'gallery:little-artist') on conflict do nothing;
  return new;
end $$;
revoke all on function art_gallery.reward_first_rating() from public,anon,authenticated;
create trigger award_gallery_first_rating
after insert on art_gallery.ratings
for each row execute function art_gallery.reward_first_rating();

create function public.gallery_rewards() returns table (stories bigint,coins bigint,medal boolean)
language sql stable security invoker set search_path='' as $$
 select count(*),coalesce(sum(t.delta),0)::bigint,
 exists(select 1 from public.user_achievements a where a.user_id=auth.uid() and a.achievement_key='gallery:little-artist')
 from public.coin_transactions t where t.user_id=auth.uid() and t.event_key like 'gallery:first-rating:story:%'
$$;
revoke all on function public.gallery_rewards() from public,anon;
grant execute on function public.gallery_rewards() to authenticated;