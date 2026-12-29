-- Owners' shifts fit around the ones typed by hand (29 Dec 2026).
-- Owners' shifts made from their game bookings:
--  1. A game that your typed shift already covers no longer adds a small extra shift for the reset time.
--     (Tonight: typed 4 PM to 8 PM, Cube 6:30 to 7:45, used to add 8:00 to 8:15.)
--  2. When an owner's shift is typed in, given or changed on top of one made from their bookings, that one is fitted around it
--     straight away. Before, both stayed.
-- A game your shift does NOT cover still adds a shift, the same as now. Nothing already on the roster is changed by running this.
-- Undo: 2026-12-29_owner_shifts_fit_undo.sql
begin;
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

create or replace function public.trg_fit_owner_auto_shifts() returns trigger language plpgsql security definer set search_path to 'public' as $function$
begin
  -- only a shift typed or changed by hand (the app's own changes are marked), and only when one made from bookings is under it
  if new.auto_gm or new.staff_id is null or new.status = 'open' or coalesce(current_setting('btb.auto_gm_sync', true), '') = 'on' then return null; end if;
  if exists (select 1 from assigned_shifts a where a.staff_id = new.staff_id and a.shift_date = new.shift_date and a.auto_gm and a.id <> new.id
               and a.custom_start_time < new.custom_end_time and new.custom_start_time < a.custom_end_time) then
    begin
      perform sync_owner_gm_shifts(new.staff_id, new.shift_date);
    exception when others then
      raise warning 'owner gm shifts not fitted: %', sqlerrm;
    end;
  end if;
  return null;
end $function$;
revoke all on function public.trg_fit_owner_auto_shifts() from public, anon, authenticated;
drop trigger if exists trg_fit_owner_auto_shifts on public.assigned_shifts;
create trigger trg_fit_owner_auto_shifts after insert or update of staff_id, shift_date, custom_start_time, custom_end_time, status on public.assigned_shifts
  for each row execute function public.trg_fit_owner_auto_shifts();
commit;
