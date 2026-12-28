-- Shared games, and training by part (29 Dec 2026, Keren).
--  1. game_bookings.gm_parts: who does the welcome, the room and the debrief when two or more people share a game, and who takes
--     over the room part way. Empty = everyone ticked is there for the whole game, the same as now.
--     {"welcome": staff id, "room": staff id, "takeover": {"id": staff id, "after": minutes after the start}, "debrief": staff id}
--     The database tidies it: someone unticked from the game comes out of it, and it goes when fewer than two are left.
--  2. staff_game_training.can_parts: which parts someone can do alone (welcome, room, debrief). A level that counts as trained covers all three.
--  3. An owner's own shift made from a shared game covers only their part. A game with no parts set works as before.
--  4. Online booking: a game can go in with an owner who is in another room on the welcome, and someone rostered on running the room.
--     Checked again here, so it can't be used to double book anyone else.
-- Nothing is deleted, no booking, shift or training record is changed by running this. Customers can't read who does which part.
-- Undo: 2026-12-29_shared_games_undo.sql
begin;

alter table public.game_bookings add column if not exists gm_parts jsonb;
alter table public.staff_game_training
  add column if not exists can_parts text[] not null default '{}',
  add column if not exists parts_set_by uuid references public.staff(id) on delete set null,
  add column if not exists parts_set_at timestamptz;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'staff_game_training_can_parts_check') then
    alter table public.staff_game_training add constraint staff_game_training_can_parts_check
      check (can_parts <@ array['welcome', 'room', 'debrief']::text[]);
  end if;
end $$;
-- the booking page needs to know who can do which part (staff ids only, like the training status it reads now)
grant select (can_parts) on public.staff_game_training to anon;
create or replace view public.public_staff_training with (security_invoker = on) as
  select staff_id, game_id, status, can_parts from public.staff_game_training;

create or replace function public.staff_game_training_stamp()
returns trigger language plpgsql security definer set search_path = public as $$
declare me uuid;
begin
  select id into me from public.staff where user_role_id = auth.uid() limit 1;
  if tg_op = 'INSERT' then
    if coalesce(new.reset_level, 0) = 0 and new.can_reset then new.reset_level := 4; end if;
    if coalesce(new.status, '') <> '' then new.status_set_at := now(); new.status_set_by := me; end if;
    if coalesce(new.reset_level, 0) > 0 then new.reset_set_at := now(); new.reset_set_by := me; end if;
    if coalesce(new.can_parts, '{}') <> '{}' then new.parts_set_at := now(); new.parts_set_by := me; end if;
  else
    if new.can_parts is distinct from old.can_parts then new.parts_set_at := now(); new.parts_set_by := me; end if;
    if new.reset_level is distinct from old.reset_level then
      new.reset_set_at := now(); new.reset_set_by := me;
    elsif new.can_reset is distinct from old.can_reset then
      new.reset_level := case when new.can_reset then 4 else 0 end;
      new.reset_set_at := now(); new.reset_set_by := me;
    end if;
    if coalesce(new.status, '') is distinct from coalesce(old.status, '') then
      new.status_set_at := now(); new.status_set_by := me;
    end if;
  end if;
  new.can_parts := coalesce(new.can_parts, '{}');
  new.reset_level := coalesce(new.reset_level, 0);
  new.can_reset := new.reset_level >= 3;
  return new;
end $$;

-- keeps gm_parts true to who is ticked on the game. Never stops a booking being saved
create or replace function public.tidy_gm_parts() returns trigger language plpgsql security definer set search_path to 'public' as $function$
declare ids jsonb; p jsonb := '{}'::jsonb; k text; a int;
begin
  if new.gm_parts is null then return new; end if;
  begin
    ids := coalesce(nullif(new.assigned_staff_ids, ''), '[]')::jsonb;
    if jsonb_typeof(ids) <> 'array' or jsonb_array_length(ids) < 2 or jsonb_typeof(new.gm_parts) <> 'object' or new.play_location = 'hire'
       or exists (select 1 from games where id = new.game_id and category is distinct from 'escape') then
      new.gm_parts := null; return new;
    end if;
    foreach k in array array['welcome', 'room', 'debrief'] loop
      if ids ? coalesce(new.gm_parts->>k, '') then p := p || jsonb_build_object(k, new.gm_parts->>k); end if;
    end loop;
    if p ? 'room' and ids ? coalesce(new.gm_parts->'takeover'->>'id', '') and new.gm_parts->'takeover'->>'id' <> p->>'room' then
      a := (new.gm_parts->'takeover'->>'after')::int;
      if a between 1 and 600 then p := p || jsonb_build_object('takeover', jsonb_build_object('id', new.gm_parts->'takeover'->>'id', 'after', a)); end if;
    end if;
    new.gm_parts := nullif(p, '{}'::jsonb);
  exception when others then new.gm_parts := null;
  end;
  return new;
end $function$;
revoke all on function public.tidy_gm_parts() from public, anon, authenticated;
drop trigger if exists trg_tidy_gm_parts on public.game_bookings;
create trigger trg_tidy_gm_parts before insert or update of gm_parts, assigned_staff_ids, game_id, play_location on public.game_bookings
  for each row execute function public.tidy_gm_parts();

-- one person's time in a shared game, in minutes from the start. Empty = no part of their own, so the whole game.
-- The welcome is the first 15 minutes and the debrief the last 15 (the same numbers as btb_gm_parts.js)
create or replace function public.gm_part_span(p jsonb, who uuid, len int) returns int4range language sql immutable set search_path to 'public' as $function$
  select case when count(*) = 0 then null else int4range(min(s), greatest(max(e), min(s) + 1)) end from (
    select 0 as s, least(15, len) as e where p->>'welcome' = who::text
    union all select 0, least(coalesce((p->'takeover'->>'after')::int, len), len) where p->>'room' = who::text
    union all select least((p->'takeover'->>'after')::int, len - 1), len where p->'takeover'->>'id' = who::text
    union all select greatest(len - 15, 0), len where p->>'debrief' = who::text) x
$function$;
revoke all on function public.gm_part_span(jsonb, uuid, int) from public, anon, authenticated;

-- can this person do this part of this game alone?
create or replace function public.gm_can_do(who text, game text, part text) returns boolean language sql stable security definer set search_path to 'public' as $function$
  select exists (select 1 from staff_game_training t join staff s on s.id = t.staff_id and s.active is not false
    where t.staff_id::text = who and t.game_id = game and (part = any(t.can_parts)
      or exists (select 1 from settings st, jsonb_array_elements(case when jsonb_typeof(st.value::jsonb) = 'string' then (st.value::jsonb #>> '{}')::jsonb else st.value::jsonb end) l
                 where st.key = 'btb_training_statuses' and l->>'id' = t.status and (l->>'qualifies')::boolean)))
$function$;
revoke all on function public.gm_can_do(text, text, text) from public, anon, authenticated;

-- online booking: an owner in another room gives the welcome, someone on shift runs the room. Gives back who does what, or nothing if it doesn't fit
create or replace function public.gm_shared_room(game text, d date, s int, len int, owner_id text, room_id text) returns jsonb
 language plpgsql stable security definer set search_path to 'public' as $function$
declare n int; ok int; deb text;
begin
  if owner_id = room_id or not exists (select 1 from staff where id::text = owner_id and is_owner and active is not false) then return null; end if;
  if not public.gm_can_do(owner_id, game, 'welcome') or not public.gm_can_do(room_id, game, 'room') then return null; end if;
  deb := case when public.gm_can_do(room_id, game, 'debrief') then room_id when public.gm_can_do(owner_id, game, 'debrief') then owner_id end;
  if deb is null then return null; end if;
  if not exists (select 1 from assigned_shifts a where a.staff_id::text = room_id and a.shift_date = d and a.status not in ('open', 'offered')
       and extract(epoch from a.custom_start_time) / 60 <= s and extract(epoch from a.custom_end_time) / 60 >= s + len) then return null; end if;
  -- the owner is at BtB in one other room, and only one: it's on when this game starts, or starts within half an hour of it
  select count(*), count(*) filter (where coalesce(play_location, '') <> 'hire' and bs - 30 <= s) into n, ok from (
    select b.play_location, (extract(epoch from b.slot_time) / 60)::int as bs, (extract(epoch from b.slot_time) / 60)::int + coalesce(g.duration, 60) as be
      from game_bookings b left join games g on g.id = b.game_id
     where b.booking_date = d and b.status in ('confirmed', 'requested', 'completed') and coalesce(b.assigned_staff_ids, '') like '%"' || owner_id || '"%') o
   where bs < s + len and (be > s or play_location = 'hire');
  if n <> 1 or ok <> 1 then return null; end if;
  return jsonb_build_object('welcome', owner_id, 'room', room_id, 'debrief', deb);
exception when others then return null;
end $function$;
revoke all on function public.gm_shared_room(text, date, int, int, text, text) from public, anon, authenticated;

-- the same check as before, plus the shared room
create or replace function public.check_online_booking_clash()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  g record; ns int; ne_room int; ne_game int; sid text; ids jsonb; cafe_max int; shared jsonb;
begin
  if new.source is distinct from 'online' or new.status not in ('confirmed','requested') or new.play_location = 'hire' then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('btb-booking-' || new.booking_date::text));

  select coalesce(duration, 60) as dur, coalesce(buffer_minutes, 30) as buf, category into g from public.games where id = new.game_id;
  ns := extract(hour from new.slot_time)::int * 60 + extract(minute from new.slot_time)::int;
  ne_game := ns + coalesce(g.dur, 60);
  ne_room := ne_game + coalesce(g.buf, 30);

  if coalesce(g.category, '') = 'cafe' then
    begin
      select coalesce(nullif((case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end) ->> 'cafeMaxTables', '')::int, 5)
        into cafe_max from public.settings where key = 'btb_booking_config';
    exception when others then cafe_max := 5; end;
    cafe_max := greatest(coalesce(cafe_max, 5), 1);
    if (select count(*) from public.game_bookings b
        where b.booking_date = new.booking_date and b.game_id = new.game_id and b.id <> new.id
          and b.status in ('confirmed','requested','completed')
          and (extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int) < ne_game
          and (extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int) + coalesce(g.dur, 60) > ns) >= cafe_max then
      raise exception 'SLOT_TAKEN: the cafe is full at this time' using errcode = 'P0001';
    end if;
  end if;

  if coalesce(g.category, '') <> 'cafe' and exists (
    select 1 from public.game_bookings b
    left join public.games og on og.id = b.game_id
    where b.booking_date = new.booking_date and b.game_id = new.game_id and b.id <> new.id
      and b.status in ('confirmed','requested','completed')
      and (
        (extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int) = ns
        or (case when b.play_location = 'hire'
              then least(coalesce(extract(hour from b.dropoff_time)::int * 60 + extract(minute from b.dropoff_time)::int, 100000),
                         extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int)
              else extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int end) < ne_room
           and (case when b.play_location = 'hire'
              then coalesce(extract(hour from b.pickup_time)::int * 60 + extract(minute from b.pickup_time)::int,
                            extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int
                              + greatest(coalesce(round(og.hire_period_hours * 60)::int, 0), coalesce(og.duration, 60)))
                   + coalesce(og.buffer_minutes, 30)
              else extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int
                   + coalesce(og.duration, 60) + coalesce(og.buffer_minutes, 30) end) > ns
      )
  ) then
    raise exception 'SLOT_TAKEN: this room is already booked at this time' using errcode = 'P0001';
  end if;

  begin ids := coalesce(nullif(new.assigned_staff_ids, ''), '[]')::jsonb; exception when others then ids := '[]'::jsonb; end;
  if jsonb_typeof(ids) <> 'array' then ids := '[]'::jsonb; end if;
  -- 29 Dec 2026 (Keren): someone rostered on who can run this room, while an owner who is in another room gives the welcome.
  -- The page sends the owner first and the person running the room second; everything is checked again here.
  if jsonb_array_length(ids) = 2 and new.status = 'confirmed' and coalesce(g.category, '') = 'escape' then
    shared := public.gm_shared_room(new.game_id, new.booking_date, ns, coalesce(g.dur, 60), ids->>0, ids->>1);
    if shared is not null then new.gm_parts := shared; end if;
  end if;
  for sid in select jsonb_array_elements_text(ids) loop
    if shared is not null and sid = ids->>0 then continue; end if; -- giving the welcome from the room next door
    if exists (
      select 1 from public.game_bookings b
      left join public.games og on og.id = b.game_id
      where b.booking_date = new.booking_date and b.id <> new.id
        and b.status in ('confirmed','requested','completed')
        and coalesce(b.assigned_staff_ids, '') like '%"' || sid || '"%'
        and not (coalesce(g.category, '') = 'cafe' and coalesce(og.category, '') = 'cafe')
        and (case when b.play_location = 'hire' and b.gm_attends is distinct from false and b.dropoff_time is not null
                  then least(extract(hour from b.dropoff_time)::int * 60 + extract(minute from b.dropoff_time)::int,
                             extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int)
                  else extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int end) < ne_game
        and (case when b.play_location = 'hire' and b.gm_attends is distinct from false and b.pickup_time is not null
                  then greatest(extract(hour from b.pickup_time)::int * 60 + extract(minute from b.pickup_time)::int,
                                extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int + coalesce(og.duration, 60))
                  else extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int + coalesce(og.duration, 60) end) > ns
    ) then
      raise exception 'SLOT_TAKEN: the game master is no longer free at this time' using errcode = 'P0001';
    end if;
  end loop;
  return new;
end $function$;

-- the same as before (29 Dec, owner_shifts_fit), plus only the owner's own part of a shared game
CREATE OR REPLACE FUNCTION public.sync_owner_gm_shifts(who uuid, d date)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  want int4multirange; manual int4multirange; r int4range; games_json jsonb; prev text;
begin
  if d is null or d < (now() at time zone 'Pacific/Auckland')::date then return; end if;
  if not exists (select 1 from staff where id = who and is_owner and active) then return; end if;
  perform pg_advisory_xact_lock(hashtextextended(who::text || d::text, 0));

  begin select value::jsonb into games_json from settings where key = 'btb_games'; exception when others then games_json := null; end;

  -- the shifts typed or changed by hand that day
  select coalesce(range_agg(int4range((extract(epoch from custom_start_time) / 60)::int, (extract(epoch from custom_end_time) / 60)::int)), '{}')
    into manual from assigned_shifts
    where staff_id = who and shift_date = d and status <> 'open' and not auto_gm
      and custom_start_time < custom_end_time;

  with b as (
    select
      case when bk.play_location = 'hire' and bk.dropoff_time is not null then bk.dropoff_time else bk.slot_time end as t0,
      case when bk.play_location = 'hire' and bk.pickup_time is not null then bk.pickup_time end as t1,
      coalesce(
        (select nullif(g->>'duration', '')::int from jsonb_array_elements(coalesce(games_json, '[]'::jsonb)) g
          where g->>'id' = bk.game_id or g->>'name' = bk.game_name order by (g->>'id' = bk.game_id) desc nulls last limit 1),
        (select duration from games where id = bk.game_id), 60) as len,
      case when bk.play_location = 'hire' then null else bk.gm_parts end as pr
    from game_bookings bk
    where bk.booking_date = d and bk.status in ('confirmed', 'completed')
      and coalesce(bk.assigned_staff_ids, '') like '%"' || who::text || '"%'
      and not (bk.play_location = 'hire' and bk.gm_attends is false)
      and not coalesce(bk.time_tbc, false) and bk.slot_time is not null
  ), m as (
    select (extract(epoch from t0) / 60)::int as s,
           case when t1 is not null and t1 > t0 then (extract(epoch from t1) / 60)::int
                else (extract(epoch from t0) / 60)::int + len end as e,
           len, public.gm_part_span(pr, who, len) as sp -- 29 Dec 2026: shared games. Only the owner's own part counts
    from b
  ), w as (
    select case when sp is null then s else s + lower(sp) end as s,
           case when sp is null then e else s + upper(sp) end as e,
           case when sp is null or lower(sp) = 0 then 30 else 0 end as before_min, -- there half an hour before the game, but not before taking over
           case when sp is null or upper(sp) >= len then 30 else 0 end as after_min
    from m
  )
  select coalesce(range_agg(int4range(greatest(s - before_min, 0), least(e + after_min, 1439))), '{}') into want from w
    where not (manual @> int4range(s, greatest(e, s + 1))); -- a typed shift that covers the whole game is left alone: no extra bit for the 30 minutes either side

  want := want - manual;

  prev := coalesce(current_setting('btb.auto_gm_sync', true), '');
  perform set_config('btb.auto_gm_sync', 'on', true);

  delete from assigned_shifts a where a.staff_id = who and a.shift_date = d and a.auto_gm
    and not exists (select 1 from unnest(want) w
      where a.custom_start_time = make_time(lower(w) / 60, lower(w) % 60, 0)
        and a.custom_end_time = make_time(upper(w) / 60, upper(w) % 60, 0));

  for r in select * from unnest(want) loop
    if not exists (select 1 from assigned_shifts where staff_id = who and shift_date = d and auto_gm
        and custom_start_time = make_time(lower(r) / 60, lower(r) % 60, 0)
        and custom_end_time = make_time(upper(r) / 60, upper(r) % 60, 0)) then
      insert into assigned_shifts (shift_date, custom_start_time, custom_end_time, staff_id, status, assigned_at, shift_type, is_standby, notes, created_by, auto_gm)
      values (d, make_time(lower(r) / 60, lower(r) % 60, 0), make_time(upper(r) / 60, upper(r) % 60, 0), who, 'assigned', now(), 'custom', false,
              'Added from your game bookings', 'Auto (game master)', true);
    end if;
  end loop;

  perform set_config('btb.auto_gm_sync', prev, true);
end $function$;

drop trigger if exists trg_owner_gm_shifts on public.game_bookings;
create trigger trg_owner_gm_shifts after insert or delete or update of booking_date, slot_time, game_id, status, assigned_staff_ids, play_location, gm_attends, dropoff_time, pickup_time, time_tbc, gm_parts on public.game_bookings
  for each row execute function public.trg_owner_gm_shifts();
commit;
