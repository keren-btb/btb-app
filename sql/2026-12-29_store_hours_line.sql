-- 29 Dec 2026. Keren: "could we say at top that we are open today and the hours", "I love that it can update itself daily too",
-- "if only me on shift, store gets locked while I go upstairs to run a game", "should adding rosters allow you to pick if store
-- is open when no games are on?", "Tick box only".
-- STATUS: live in the database since 29 Dec 2026, on Keren's "Put it live".
--
-- 1. A tick on every shift: "Store open when no games are on". Ticked for every shift there is now and every new one.
-- 2. public_store_hours(first day, how many days): when the store (board games, casual VR, walk-ins) is open, worked out from
--    the roster and the game bookings. The website, the BtB app and the daily message all read this one answer.
--    The store is open while someone on a ticked shift isn't running a game. Someone running a game is away from 15 minutes
--    before it starts until 15 minutes after it ends. A stretch shorter than an hour isn't shown. On-call shifts don't count.
--    In a shared game (gm_parts) each person is only away for their own part.
--    A game with no game master yet takes up one of the people on shift. Cafe bookings are in the store, so they don't close it.
--    Hours Keren sets by hand for a day (Settings > Website wording > Today's line) win. Closed days are closed.
-- Visitors get the times only. The first names of who is on are only given to a staff login.
-- Needs 2026-12-29_shared_games.sql (game_bookings.gm_parts and gm_part_span), which is live.
-- Adds 1 column and 1 function. No shift or booking is changed. Undo: 2026-12-29_store_hours_line_undo.sql

alter table public.assigned_shifts add column if not exists store_open boolean not null default true;
comment on column public.assigned_shifts.store_open is 'Store open when no games are on (tick on the shift). Unticked: this shift does not open the store on the website line.';

create or replace function public.public_store_hours(p_from date default null, p_days int default 1)
returns jsonb
language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $fn$
declare
  cfg jsonb; today date := (now() at time zone 'Pacific/Auckland')::date; d date; n int; res jsonb := '[]'::jsonb;
  hand jsonb; shut boolean; hours int4multirange; r int4range; auto jsonb; who text; staff_login boolean := coalesce(public.is_staff(), false);
  away constant int := 15; shortest constant int := 60;
begin
  -- today up to 14 days ahead, for anyone
  d := greatest(coalesce(p_from, today), today);
  n := least(greatest(coalesce(p_days, 1), 1), 14);
  select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end
    into cfg from settings where key = 'btb_booking_config';

  for i in 0 .. n - 1 loop
    exit when d + i > today + 14;
    shut := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(cfg->'closedDates') = 'array' then cfg->'closedDates' else '[]' end) c
      where left(case when jsonb_typeof(c) = 'string' then c #>> '{}' else coalesce(c->>'date', '') end, 10) = (d + i)::text);
    hand := null;
    select x->'store' into hand from jsonb_array_elements(case when jsonb_typeof(cfg#>'{openLine,days}') = 'array' then cfg#>'{openLine,days}' else '[]' end) x
      where x->>'date' = (d + i)::text and jsonb_typeof(x->'store') = 'array' limit 1;

    with sh as (  -- who is on, in minutes from midnight
      select s.staff_id, (extract(epoch from s.custom_start_time) / 60)::int a, (extract(epoch from s.custom_end_time) / 60)::int b
      from assigned_shifts s
      where s.shift_date = d + i and s.staff_id is not null and s.status in ('assigned', 'claimed', 'unclaim_requested')
        and s.store_open and not coalesce(s.is_standby, false) and s.custom_start_time < s.custom_end_time
    ), gm as (  -- games, and how long each one keeps its game master away from the store
      select coalesce(b.assigned_staff_ids, '') ids, b.gm_parts parts,
        case when b.play_location = 'hire' then least(coalesce(b.dropoff_time, b.slot_time), b.slot_time) else b.slot_time end t0,
        case when b.play_location = 'hire' and b.pickup_time > b.slot_time then (extract(epoch from b.pickup_time) / 60)::int
             else (extract(epoch from b.slot_time) / 60)::int + coalesce(g.duration, 60) end z
      from game_bookings b left join games g on g.id = b.game_id
      where b.booking_date = d + i and b.slot_time is not null and b.status in ('confirmed', 'completed')
        and coalesce(g.category, '') <> 'cafe' and not (b.play_location = 'hire' and b.gm_attends is false)
    ), g2 as (select ids, parts, (extract(epoch from t0) / 60)::int s0, z from gm)
    , busy as (  -- when each person on shift is away: the whole game, or their own part of a shared one
      select sh.staff_id, g2.s0 + coalesce(lower(p.sp), 0) - away a, coalesce(g2.s0 + upper(p.sp), g2.z) + away b
      from (select distinct staff_id from sh) sh join g2 on g2.ids like '%"' || sh.staff_id::text || '"%'
      cross join lateral (select public.gm_part_span(g2.parts, sh.staff_id, greatest(g2.z - g2.s0, 1)) sp) p)
    , t as (select m from generate_series(0, 1435, 5) m)
    , free as (
      select t.m from t
      where (select count(distinct sh.staff_id) from sh where sh.a <= t.m and sh.b > t.m
               and not exists (select 1 from busy o where o.staff_id = sh.staff_id and o.a <= t.m and o.b > t.m))
          > (select count(*) from g2 where g2.s0 - away <= t.m and g2.z + away > t.m and g2.ids not like '%"%-%"%')
    )
    select range_agg(int4range(free.m, free.m + 5)) into hours from free;

    auto := '[]'::jsonb;
    if not shut then
      for r in select u from unnest(coalesce(hours, '{}'::int4multirange)) u loop
        if upper(r) - lower(r) >= shortest then
          auto := auto || jsonb_build_object('open', to_char(make_time(lower(r) / 60, lower(r) % 60, 0), 'HH24:MI'),
            'close', case when upper(r) >= 1440 then '23:59' else to_char(make_time(upper(r) / 60, upper(r) % 60, 0), 'HH24:MI') end);
        end if;
      end loop;
    end if;

    who := null;
    if staff_login then
      select string_agg(x.nm, ', ' order by x.a) into who from (
        select split_part(st.name, ' ', 1) nm, min(s.custom_start_time) a
        from assigned_shifts s join staff st on st.id = s.staff_id
        where s.shift_date = d + i and s.status in ('assigned', 'claimed', 'unclaim_requested') and not coalesce(s.is_standby, false)
        group by 1) x;
    end if;

    res := res || (jsonb_build_object('date', (d + i)::text, 'store', coalesce(hand, auto), 'auto', auto, 'byHand', hand is not null, 'closedDay', shut)
      || case when staff_login then jsonb_build_object('who', coalesce(who, '')) else '{}'::jsonb end);
  end loop;
  return res;
end $fn$;

revoke all on function public.public_store_hours(date, int) from public;
grant execute on function public.public_store_hours(date, int) to anon, authenticated, service_role;
