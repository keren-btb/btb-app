-- Undo for 2026-12-29_shared_games.sql. Puts the two booking functions and the training stamp back as they were.
-- The new columns stay (gm_parts, can_parts), so nothing anyone has set is lost; the app before this change doesn't look at them.
begin;
drop trigger if exists trg_tidy_gm_parts on public.game_bookings;
create or replace function public.check_online_booking_clash()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  g record; ns int; ne_room int; ne_game int; sid text; ids jsonb; cafe_max int;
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
  for sid in select jsonb_array_elements_text(ids) loop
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
        (select duration from games where id = bk.game_id), 60) as len
    from game_bookings bk
    where bk.booking_date = d and bk.status in ('confirmed', 'completed')
      and coalesce(bk.assigned_staff_ids, '') like '%"' || who::text || '"%'
      and not (bk.play_location = 'hire' and bk.gm_attends is false)
      and not coalesce(bk.time_tbc, false) and bk.slot_time is not null
  ), m as (
    select (extract(epoch from t0) / 60)::int as s,
           case when t1 is not null and t1 > t0 then (extract(epoch from t1) / 60)::int
                else (extract(epoch from t0) / 60)::int + len end as e
    from b
  )
  select coalesce(range_agg(int4range(greatest(s - 30, 0), least(e + 30, 1439))), '{}') into want from m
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

create or replace function public.staff_game_training_stamp()
returns trigger language plpgsql security definer set search_path = public as $$
declare me uuid;
begin
  select id into me from public.staff where user_role_id = auth.uid() limit 1;
  if tg_op = 'INSERT' then
    if coalesce(new.reset_level, 0) = 0 and new.can_reset then new.reset_level := 4; end if;
    if coalesce(new.status, '') <> '' then new.status_set_at := now(); new.status_set_by := me; end if;
    if coalesce(new.reset_level, 0) > 0 then new.reset_set_at := now(); new.reset_set_by := me; end if;
  else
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
  new.reset_level := coalesce(new.reset_level, 0);
  new.can_reset := new.reset_level >= 3;
  return new;
end $$;
drop trigger if exists trg_owner_gm_shifts on public.game_bookings;
create trigger trg_owner_gm_shifts after insert or delete or update of booking_date, slot_time, game_id, status, assigned_staff_ids, play_location, gm_attends, dropoff_time, pickup_time, time_tbc on public.game_bookings
  for each row execute function public.trg_owner_gm_shifts();
drop function if exists public.gm_shared_room(text, date, int, int, text, text);
drop function if exists public.gm_can_do(text, text, text);
drop function if exists public.gm_part_span(jsonb, uuid, int);
drop function if exists public.tidy_gm_parts();
commit;
