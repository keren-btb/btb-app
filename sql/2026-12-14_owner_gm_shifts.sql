-- 2026-12-14: Owners' shifts add themselves from game master bookings.
-- For owners only (staff.is_owner): each confirmed/completed booking they are game master on wants a shift
-- from 30 minutes before the start to 30 minutes after the game ends (hire with drop-off and pick-up
-- times: drop-off to pick-up, with the same 30 minutes). Overlapping or back-to-back games make one shift.
-- Time already inside a shift someone added by hand is left alone; only the missing part is added.
-- Shifts added this way have auto_gm = true and are the only ones this ever changes or removes
-- (Keren approved that, 14 Dec 2026). Editing one by hand makes it an ordinary shift. Past days are never touched.

alter table public.assigned_shifts add column if not exists auto_gm boolean not null default false;

create or replace function public.sync_owner_gm_shifts(who uuid, d date)
returns void language plpgsql security definer set search_path to 'public' as $$
declare
  want int4multirange; manual int4multirange; r int4range; sid uuid; games_json jsonb; prev text;
begin
  if d is null or d < (now() at time zone 'Pacific/Auckland')::date then return; end if;
  if not exists (select 1 from staff where id = who and is_owner and active) then return; end if;
  perform pg_advisory_xact_lock(hashtextextended(who::text || d::text, 0));

  begin select value::jsonb into games_json from settings where key = 'btb_games'; exception when others then games_json := null; end;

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
  select coalesce(range_agg(int4range(greatest(s - 30, 0), least(e + 30, 1439))), '{}') into want from m;

  select coalesce(range_agg(int4range((extract(epoch from custom_start_time) / 60)::int, (extract(epoch from custom_end_time) / 60)::int)), '{}')
    into manual from assigned_shifts
    where staff_id = who and shift_date = d and status <> 'open' and not auto_gm
      and custom_start_time < custom_end_time;
  want := want - manual;

  prev := coalesce(current_setting('btb.auto_gm_sync', true), '');
  perform set_config('btb.auto_gm_sync', 'on', true);

  -- auto shifts that are no longer exactly right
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
end $$;
revoke all on function public.sync_owner_gm_shifts(uuid, date) from public, anon, authenticated;

create or replace function public.trg_owner_gm_shifts()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare o record;
begin
  -- a problem here must never stop a booking being saved
  begin
    for o in select id from staff where is_owner and active loop
      if tg_op <> 'INSERT' and coalesce(old.assigned_staff_ids, '') like '%"' || o.id::text || '"%' then
        perform sync_owner_gm_shifts(o.id, old.booking_date);
      end if;
      if tg_op <> 'DELETE' and coalesce(new.assigned_staff_ids, '') like '%"' || o.id::text || '"%' then
        perform sync_owner_gm_shifts(o.id, new.booking_date);
      end if;
    end loop;
  exception when others then
    raise warning 'owner gm shifts not updated: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.trg_owner_gm_shifts() from public, anon, authenticated;

drop trigger if exists trg_owner_gm_shifts on public.game_bookings;
create trigger trg_owner_gm_shifts
  after insert or delete or update of booking_date, slot_time, game_id, status, assigned_staff_ids, play_location, gm_attends, dropoff_time, pickup_time, time_tbc
  on public.game_bookings for each row execute function public.trg_owner_gm_shifts();

-- an auto shift someone edits by hand becomes theirs
create or replace function public.keep_hand_edited_shift()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if old.auto_gm and coalesce(current_setting('btb.auto_gm_sync', true), '') <> 'on'
     and (new.staff_id, new.shift_date, new.custom_start_time, new.custom_end_time, new.status, new.notes)
         is distinct from (old.staff_id, old.shift_date, old.custom_start_time, old.custom_end_time, old.status, old.notes) then
    new.auto_gm := false;
  end if;
  return new;
end $$;
drop trigger if exists trg_keep_hand_edited_shift on public.assigned_shifts;
create trigger trg_keep_hand_edited_shift before update on public.assigned_shifts
  for each row execute function public.keep_hand_edited_shift();

-- the sync may change shifts whoever saved the booking
do $$
declare src text := pg_get_functiondef('public.enforce_assigned_shifts_self_edit'::regproc);
begin
  if position('btb.auto_gm_sync' in src) = 0 then
    execute replace(src, 'IF public.is_admin_or_manager() THEN',
      E'IF coalesce(current_setting(''btb.auto_gm_sync'', true), '''') = ''on'' THEN\n    RETURN NEW;\n  END IF;\n\n  IF public.is_admin_or_manager() THEN');
  end if;
end $$;

-- accepting a booking request: owners get their shift from the trigger above, so no extra one here
do $$
declare src text := pg_get_functiondef('public.respond_booking_request'::regproc);
  was text := E'if not exists (\n    select 1 from public.assigned_shifts sh';
begin
  if position('o_owner.is_owner' in src) = 0 then
    if position(was in src) = 0 then raise exception 'respond_booking_request has changed; not edited'; end if;
    execute replace(src, was, E'if not exists (select 1 from public.staff o_owner where o_owner.id = who and o_owner.is_owner)\n  and not exists (\n    select 1 from public.assigned_shifts sh');
  end if;
end $$;

-- fill in the bookings already made from today on
select public.sync_owner_gm_shifts(s.id, x.booking_date)
from public.staff s
cross join (select distinct booking_date from public.game_bookings where booking_date >= (now() at time zone 'Pacific/Auckland')::date) x
where s.is_owner and s.active;
