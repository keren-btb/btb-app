-- Undo for 2026-12-31_players_phones.sql: puts the two changed functions back as they were and takes the players' phones part out.
-- Only the short-lived links to players' phones are lost.
begin;
drop function if exists public.room_join_key(text, uuid);
drop function if exists public.room_screen_join(text);
delete from public.room_screens where booking_id is not null;
create or replace function public.room_screen_get(p_id uuid, p_secret uuid, p_v bigint default 0) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare s public.room_screens; n public.room_now; b record; t jsonb := null;
begin
  select * into s from public.room_screens where id = p_id and secret = p_secret;
  if not found then return jsonb_build_object('gone', true); end if;
  if s.seen_at < now() - interval '10 seconds' then update public.room_screens set seen_at = now() where id = s.id; end if;
  if s.game_id is null then return jsonb_build_object('code', s.code); end if;
  select * into n from public.room_now where game_id = s.game_id;
  if not found then return jsonb_build_object('linked', true, 'v', 0); end if;
  select timer_sec, timer_running, timer_started_at into b from public.game_bookings where id = n.booking_id;
  if found then
    t := jsonb_build_object('run', coalesce(b.timer_running, false),
      'sec', coalesce(b.timer_sec, 0) + case when b.timer_running and b.timer_started_at is not null
        then greatest(0, extract(epoch from now() - b.timer_started_at)) else 0 end);
  end if;
  return jsonb_build_object('linked', true, 'v', n.v, 't', t)
    || case when n.v is distinct from p_v then jsonb_build_object('state', n.state) else '{}'::jsonb end;
end $$;
create or replace function public.room_screen_list(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'on', seen_at > now() - interval '40 seconds',
    'ago', round(extract(epoch from now() - seen_at))) order by created_at) from public.room_screens where game_id = p_game), '[]'::jsonb);
end $$;
drop table if exists public.room_joins;
alter table public.room_screens drop column if exists booking_id;
commit;
