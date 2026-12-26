-- Undo for 2026-12-27_casual_bookings_and_merge.sql: casual logins look customers up as before, and the owners' duplicate
-- check and merge go away. Customers already merged stay merged. The two small tables (client_not_same, client_merges)
-- are left where they are, so nothing is lost.
drop trigger if exists before_own_client_guard on public.game_bookings;
drop function if exists public.guard_own_client_booking();
create or replace function public.staff_find_client_id(p_email text, p_phone text)
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare e text := nullif(lower(btrim(coalesce(p_email,''))), ''); ph text := public.past_phone(p_phone); cid uuid; past boolean; n int;
begin
  if public.current_user_role() is null then raise exception 'Staff login required' using errcode = '42501'; end if;
  if e is null and (ph is null or length(ph) < 7) then return null; end if;
  select c.id into cid from public.clients c
   where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
   order by (c.id in (select public.past_open_client_ids())) desc, c.created_at limit 1;
  if cid is null then return null; end if;
  past := public.past_lock_on() and not public.past_unlocked() and not exists (select 1 from public.past_open_client_ids() x where x = cid);
  if past then
    select count(*) into n from public.past_lock_lookups where user_id = auth.uid() and at > now() - interval '1 hour' and client_id <> cid;
    if n >= 20 then raise exception 'Too many past customers looked up in the last hour. Please try again later, or ask Keren or Joolz.' using errcode = 'P0001'; end if;
    insert into public.past_lock_lookups (user_id, client_id) values (auth.uid(), cid)
      on conflict (user_id, client_id) do update set at = now();
    delete from public.past_lock_lookups where at < now() - interval '30 days';
  end if;
  return cid;
end $function$;

create or replace function public.set_created_by_staff()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then new.created_by_staff := public.my_staff_id(); else new.created_by_staff := null; end if;
  else
    new.created_by_staff := old.created_by_staff;
  end if;
  return new;
end $function$;

drop function if exists public.client_duplicate_count();
drop function if exists public.client_duplicates();
drop function if exists public.client_not_same_person(uuid, uuid);
drop function if exists public.merge_clients(uuid, uuid, text[]);
drop function if exists public.undo_client_merge(uuid);
drop function if exists public._client_pairs();
drop function if exists public._client_card(uuid);
drop function if exists public._client_open(uuid);
