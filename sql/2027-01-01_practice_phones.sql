-- 1 Jan 2027, Keren: "In game guide the qr code doesn't work". In Practise there is no booking, so there was no code to give.
-- This gives a practice its own code. It sits in its own table, apart from real games: nothing about room_now, room_joins, room_screens
-- or a booking is read or changed here. A phone with the code sees that one practice's screen only, for up to 12 hours.
-- Run this before the pages go up (game_guide 1.17.0). Safe to run twice. Undo: 2027-01-01_practice_phones_undo.sql
begin;
create table if not exists public.room_practice (
  key        text primary key,
  user_id    uuid not null,
  game_id    text not null references public.game_guides(game_id) on delete cascade,
  state      jsonb,
  v          bigint not null default 0,
  sec        numeric not null default 0,
  run        boolean not null default false,
  sent_at    timestamptz not null default now(),
  seen_at    timestamptz,
  created_at timestamptz not null default now()
);
comment on table public.room_practice is 'Practice with a game guide, shown on a phone with a QR code. Scrap: rows older than 12 hours are cleared.';
alter table public.room_practice enable row level security;
revoke all on public.room_practice from anon, authenticated;

-- staff: a new code for this practice
create or replace function public.room_practice_key(p_game text) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare k text;
begin
  if not public.is_staff() or auth.uid() is null then raise exception 'Staff only'; end if;
  if not exists (select 1 from public.game_guides where game_id = p_game) then raise exception 'This game has no guide'; end if;
  delete from public.room_practice where created_at < now() - interval '12 hours';
  insert into public.room_practice (key, user_id, game_id) values (replace(gen_random_uuid()::text, '-', ''), auth.uid(), p_game) returning key into k;
  return k;
end $$;

-- staff: what their own practice shows now. An empty state ends it
create or replace function public.room_practice_send(p_key text, p_state jsonb, p_sec numeric, p_run boolean) returns bigint
language plpgsql security definer set search_path = public, pg_temp as $$
declare nv bigint;
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  if pg_column_size(p_state) > 60000 then raise exception 'That is too much for the screen'; end if;
  update public.room_practice set state = nullif(p_state, 'null'::jsonb), sec = coalesce(p_sec, 0), run = coalesce(p_run, false), sent_at = now(), v = v + 1
    where key = p_key and user_id = auth.uid() and created_at > now() - interval '12 hours' returning v into nv;
  return nv;
end $$;

-- staff: is a phone showing their practice now
create or replace function public.room_practice_seen(p_key text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.is_staff() and exists (select 1 from public.room_practice where key = p_key and user_id = auth.uid() and seen_at > now() - interval '40 seconds')
$$;

-- a phone: the practice its code belongs to. No login
create or replace function public.room_practice_get(p_key text, p_v bigint default 0) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.room_practice;
begin
  select * into r from public.room_practice where key = p_key and created_at > now() - interval '12 hours';
  if not found then return jsonb_build_object('no', true); end if;
  if r.seen_at is null or r.seen_at < now() - interval '10 seconds' then update public.room_practice set seen_at = now() where key = p_key; end if;
  if r.state is null then return jsonb_build_object('linked', true, 'v', r.v) || case when r.v > 0 then jsonb_build_object('over', true) else '{}'::jsonb end; end if;
  return jsonb_build_object('linked', true, 'v', r.v, 't', jsonb_build_object('run', r.run,
      'sec', r.sec + case when r.run then greatest(0, extract(epoch from now() - r.sent_at)) else 0 end))
    || case when r.v is distinct from p_v then jsonb_build_object('state', r.state) else '{}'::jsonb end;
end $$;

revoke all on function public.room_practice_key(text), public.room_practice_send(text, jsonb, numeric, boolean), public.room_practice_seen(text), public.room_practice_get(text, bigint) from public, anon, authenticated;
grant execute on function public.room_practice_key(text), public.room_practice_send(text, jsonb, numeric, boolean), public.room_practice_seen(text) to authenticated;
grant execute on function public.room_practice_get(text, bigint) to anon, authenticated;
commit;
