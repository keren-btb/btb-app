-- 2026-12-21 (NZ) — Owners' free times open closed weekdays on the booking page (Keren's Option A, 20 Dec 2026).
-- Applied as migration owner_open_closed_weekdays on 20 Dec 2026 (UTC), on Keren's go-ahead to build it overnight.
--
-- What it does
-- 1. public_staff_owners: a public list of which staff ids are owners (active ones only). Just the id, no name or
--    anything else. The booking page uses it so ONLY an owner's free time (My Week) can open a weekday that is
--    closed in Booking config > Opening hours (e.g. Mondays). A casual's free time never opens a closed day.
-- 2. guard_closed_weekday_booking (before insert on game_bookings): an online booking from the public booking page
--    (source 'online', status confirmed or requested, played here, not a hire) is refused with SLOT_TAKEN when
--      a) its date is in Booking config > Closed days (e.g. 25 Dec), or
--      b) its weekday is closed in Opening hours and no active owner is free (My Week) for the whole game
--         (or rostered: a roster shift covering the whole game also counts, so staff booking links still work).
--    Staff-made bookings, enquiries, time requests and hires are not touched.
--
-- Undo: drop trigger before_closed_weekday_guard on public.game_bookings;
--       drop function public.guard_closed_weekday_booking();
--       drop view public.public_staff_owners; revoke select (is_owner) on public.staff from anon;

grant select (is_owner) on public.staff to anon;

create or replace view public.public_staff_owners with (security_invoker = on) as
  select id as staff_id
  from public.staff
  where is_owner is true and active is not false;

grant select on public.public_staff_owners to anon, authenticated;

create or replace function public.guard_closed_weekday_booking()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  cfg jsonb; dow int; isodow int; oh jsonb; day_open boolean := false;
  ns int; ne int; dur int; ok boolean;
begin
  if coalesce(auth.role(), '') <> 'anon' or new.source is distinct from 'online'
     or new.status not in ('confirmed', 'requested') or coalesce(new.play_location, 'in_house') = 'hire'
     or new.booking_date is null or new.slot_time is null then
    return new;
  end if;

  begin
    select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end
      into cfg from public.settings where key = 'btb_booking_config';
  exception when others then
    return new; -- can't read the config: leave it to the booking page, as before
  end;
  if cfg is null then return new; end if;

  -- a) Closed days list (Settings > Booking config > Closed days)
  if exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(cfg->'closedDates') = 'array' then cfg->'closedDates' else '[]'::jsonb end) c
    where left(case when jsonb_typeof(c) = 'string' then c #>> '{}' else coalesce(c->>'date', '') end, 10) = new.booking_date::text
  ) then
    raise exception 'SLOT_TAKEN: we are closed on this day' using errcode = 'P0001';
  end if;

  -- b) Weekday closed in Opening hours: only an owner's free time opens it
  dow := extract(dow from new.booking_date)::int;        -- 0 = Sun
  isodow := case when dow = 0 then 7 else dow end;         -- staff_free_times uses 1 = Mon .. 7 = Sun
  if jsonb_typeof(cfg->'openingHours') is distinct from 'array' then return new; end if;
  select x into oh from jsonb_array_elements(cfg->'openingHours') x
    where (x->>'day') ~ '^\d+$' and (x->>'day')::int = dow limit 1;
  day_open := oh is not null and coalesce(oh->>'open', '') <> '';
  if day_open then return new; end if;

  select coalesce(duration, 60) into dur from public.games where id = new.game_id;
  ns := extract(hour from new.slot_time)::int * 60 + extract(minute from new.slot_time)::int;
  ne := ns + coalesce(dur, 60);

  select exists (
    select 1
    from public.staff s
    join public.staff_free_times f on f.staff_id = s.id
    where s.is_owner is true and s.active is not false
      and (
        (exists (select 1 from public.staff_free_day_overrides o where o.staff_id = s.id and o.free_date = new.booking_date)
          and f.scope = 'date' and f.free_date = new.booking_date)
        or
        (not exists (select 1 from public.staff_free_day_overrides o where o.staff_id = s.id and o.free_date = new.booking_date)
          and f.scope = 'usual' and f.day_of_week = isodow)
      )
      and (extract(hour from f.start_time)::int * 60 + extract(minute from f.start_time)::int) <= ns
      and (extract(hour from f.end_time)::int * 60 + extract(minute from f.end_time)::int) >= ne
  ) into ok;

  -- Someone the owners have put on the roster for the whole game also counts (a roster shift is set by the owners,
  -- so staff 'locked booking links' for a rostered closed day keep working as before). Free times alone never do.
  if not ok then
    select exists (
      select 1 from public.assigned_shifts a
      where a.shift_date = new.booking_date and a.staff_id is not null and a.status is distinct from 'open'
        and a.custom_start_time is not null and a.custom_end_time is not null
        and (extract(hour from a.custom_start_time)::int * 60 + extract(minute from a.custom_start_time)::int) <= ns
        and (extract(hour from a.custom_end_time)::int * 60 + extract(minute from a.custom_end_time)::int) >= ne
    ) into ok;
  end if;

  if not ok then
    raise exception 'SLOT_TAKEN: we are not open at this time' using errcode = 'P0001';
  end if;
  return new;
end $function$;

revoke all on function public.guard_closed_weekday_booking() from public, anon, authenticated;

drop trigger if exists before_closed_weekday_guard on public.game_bookings;
create trigger before_closed_weekday_guard
  before insert on public.game_bookings
  for each row execute function public.guard_closed_weekday_booking();
