-- 31 Dec 2026 (Keren): players scan a QR code to see their clues on their own phones.
-- A phone linked this way belongs to ONE booking: it never sees another group's game, and stops after 12 hours.
-- BtB's own tablets (linked with the 6 numbers) work as before. Safe to run twice. Undo: 2026-12-31_players_phones_undo.sql
begin;
alter table public.room_screens add column if not exists booking_id uuid references public.game_bookings(id) on delete cascade;
comment on column public.room_screens.booking_id is 'Set = a player''s own phone, for this booking only. Empty = one of our own screens.';
create table if not exists public.room_joins (
  booking_id uuid primary key references public.game_bookings(id) on delete cascade,
  game_id    text not null references public.game_guides(game_id) on delete cascade,
  key        text not null unique,
  created_at timestamptz not null default now()
);
alter table public.room_joins enable row level security;
revoke all on public.room_joins from anon, authenticated;

-- staff: the key inside this booking's QR code. A new one after 12 hours.
create or replace function public.room_join_key(p_game text, p_booking uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare k text;
begin
  if not public.is_staff() or not exists (select 1 from public.game_bookings b where b.id = p_booking and b.game_id = p_game
      and (public.sees_all_bookings() or public.my_booking(b.id, b.assigned_staff_ids, b.created_by_staff))) then
    raise exception 'You can''t show a QR code for this game';
  end if;
  insert into public.room_joins as j (booking_id, game_id, key) values (p_booking, p_game, replace(gen_random_uuid()::text, '-', ''))
  on conflict (booking_id) do update set
    key = case when j.created_at < now() - interval '12 hours' then excluded.key else j.key end,
    created_at = case when j.created_at < now() - interval '12 hours' then now() else j.created_at end
  returning key into k;
  return k;
end $$;

-- a player's phone: joins with the key from the QR code. No login.
create or replace function public.room_screen_join(p_key text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare j public.room_joins; r public.room_screens;
begin
  select * into j from public.room_joins where key = p_key and created_at > now() - interval '12 hours' for update;
  if not found then return jsonb_build_object('no', true); end if;
  delete from public.room_screens where booking_id is not null and created_at < now() - interval '1 day';
  if (select count(*) from public.room_screens where booking_id = j.booking_id) >= 40 then return jsonb_build_object('no', true, 'full', true); end if;
  insert into public.room_screens (code, game_id, booking_id) values ('', j.game_id, j.booking_id) returning * into r;
  return jsonb_build_object('id', r.id, 'secret', r.secret);
end $$;

-- as before, plus: a player's phone gets this only while its own booking is the one on the screen
create or replace function public.room_screen_get(p_id uuid, p_secret uuid, p_v bigint default 0) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare s public.room_screens; n public.room_now; b record; t jsonb := null;
begin
  select * into s from public.room_screens where id = p_id and secret = p_secret;
  if not found or (s.booking_id is not null and s.created_at < now() - interval '12 hours') then return jsonb_build_object('gone', true); end if;
  if s.seen_at < now() - interval '10 seconds' then update public.room_screens set seen_at = now() where id = s.id; end if;
  if s.game_id is null then return jsonb_build_object('code', s.code); end if;
  select * into n from public.room_now where game_id = s.game_id;
  if not found then return jsonb_build_object('linked', true, 'v', 0); end if;
  if s.booking_id is not null and n.booking_id is distinct from s.booking_id then return jsonb_build_object('linked', true, 'over', true); end if;
  select timer_sec, timer_running, timer_started_at into b from public.game_bookings where id = n.booking_id;
  if found then
    t := jsonb_build_object('run', coalesce(b.timer_running, false),
      'sec', coalesce(b.timer_sec, 0) + case when b.timer_running and b.timer_started_at is not null
        then greatest(0, extract(epoch from now() - b.timer_started_at)) else 0 end);
  end if;
  return jsonb_build_object('linked', true, 'v', n.v, 't', t)
    || case when n.v is distinct from p_v then jsonb_build_object('state', n.state) else '{}'::jsonb end;
end $$;

-- as before, plus which booking a player's phone belongs to
create or replace function public.room_screen_list(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'on', seen_at > now() - interval '40 seconds', 'booking', booking_id,
    'ago', round(extract(epoch from now() - seen_at))) order by created_at) from public.room_screens
    where game_id = p_game and (booking_id is null or created_at > now() - interval '12 hours')), '[]'::jsonb);
end $$;

revoke all on function public.room_join_key(text, uuid), public.room_screen_join(text) from public, anon, authenticated;
grant execute on function public.room_join_key(text, uuid) to authenticated;
grant execute on function public.room_screen_join(text) to anon, authenticated;
commit;
