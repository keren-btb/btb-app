-- Game guide and players' screen in Control Room (30 Dec 2026). Keren: "Yes you can build into control room".
-- Run this BEFORE the pages go up. Only adds things: nothing existing is changed.
-- No puzzle answers are in this file or anywhere in GitHub (this repo is public). An owner loads each game's guide
-- (steps, nudges, answers, photos) from a file, inside the app.

-- 1. One guide per game. Staff can read it. Changes only go through the functions below.
create table if not exists public.game_guides (
  game_id    text primary key,
  name       text not null,
  guide      jsonb not null,                       -- the steps, items, photos and drafted nudges
  words      jsonb not null default '{}'::jsonb,   -- nudges staff have reworded
  own        jsonb not null default '{}'::jsonb,   -- nudges and messages staff added
  pics       jsonb not null default '{}'::jsonb,   -- picture clues staff added
  look       jsonb not null default '{}'::jsonb,   -- background, fonts, colours of the players' screen
  updated_at timestamptz not null default now()
);
alter table public.game_guides enable row level security;
revoke all on public.game_guides from anon, authenticated;
grant select on public.game_guides to authenticated;
drop policy if exists game_guides_read on public.game_guides;
create policy game_guides_read on public.game_guides for select to authenticated using ((select public.is_staff()));

-- 2. What each group has done, with times. Follows the booking: whoever can see the booking can see and save this.
create table if not exists public.game_guide_runs (
  booking_id uuid primary key references public.game_bookings(id) on delete cascade,
  game_id    text not null,
  state      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.game_guide_runs enable row level security;
revoke all on public.game_guide_runs from anon, authenticated;
grant select, insert, update on public.game_guide_runs to authenticated;
drop policy if exists game_guide_runs_read on public.game_guide_runs;
drop policy if exists game_guide_runs_add on public.game_guide_runs;
drop policy if exists game_guide_runs_change on public.game_guide_runs;
create policy game_guide_runs_read on public.game_guide_runs for select to authenticated
  using ((select public.is_staff()) and exists (select 1 from public.game_bookings b where b.id = booking_id));
create policy game_guide_runs_add on public.game_guide_runs for insert to authenticated
  with check ((select public.is_staff()) and exists (select 1 from public.game_bookings b where b.id = booking_id));
create policy game_guide_runs_change on public.game_guide_runs for update to authenticated
  using ((select public.is_staff()) and exists (select 1 from public.game_bookings b where b.id = booking_id))
  with check ((select public.is_staff()) and exists (select 1 from public.game_bookings b where b.id = booking_id));

-- 3. Players' screens. A screen has no login. It makes itself a long secret and shows a short code; staff type the code
--    in the guide to link it to a game. It can then read only what was sent to that game's screen. Nobody reads these
--    tables directly.
create table if not exists public.room_screens (
  id         uuid primary key default gen_random_uuid(),
  secret     uuid not null default gen_random_uuid(),
  code       text not null,
  game_id    text references public.game_guides(game_id) on delete cascade,
  created_at timestamptz not null default now(),
  seen_at    timestamptz not null default now()
);
create unique index if not exists room_screens_code on public.room_screens (code) where game_id is null;
create table if not exists public.room_now (
  game_id    text primary key references public.game_guides(game_id) on delete cascade,
  booking_id uuid references public.game_bookings(id) on delete set null,
  state      jsonb not null default '{}'::jsonb,
  v          bigint not null default 1
);
alter table public.room_screens enable row level security;
alter table public.room_now enable row level security;
revoke all on public.room_screens, public.room_now from anon, authenticated;

-- a screen starts up: gets its id, secret and the code to show
create or replace function public.room_screen_start() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.room_screens; c text; n int := 0;
begin
  -- waiting screens nobody linked are cleared after a day
  delete from public.room_screens where game_id is null and seen_at < now() - interval '1 day';
  if (select count(*) from public.room_screens where game_id is null and created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'Too many screens waiting. Try again in ten minutes.';
  end if;
  loop
    c := lpad((floor(random() * 1000000))::int::text, 6, '0'); n := n + 1;
    begin
      insert into public.room_screens (code) values (c) returning * into r; exit;
    exception when unique_violation then if n > 20 then raise; end if;
    end;
  end loop;
  return jsonb_build_object('id', r.id, 'secret', r.secret, 'code', r.code);
end $$;

-- a screen asks what to show. p_v = the version it already has, so most answers are tiny.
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

-- staff: link a screen by its code, see what's linked, take one off
create or replace function public.room_screen_link(p_code text, p_game text) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  update public.room_screens set game_id = p_game
   where game_id is null and code = regexp_replace(coalesce(p_code, ''), '\D', '', 'g') and seen_at > now() - interval '10 minutes';
  return found;
end $$;
create or replace function public.room_screen_list(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'on', seen_at > now() - interval '40 seconds',
    'ago', round(extract(epoch from now() - seen_at))) order by created_at) from public.room_screens where game_id = p_game), '[]'::jsonb);
end $$;
create or replace function public.room_screen_unlink(p_id uuid) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  delete from public.room_screens where id = p_id;
  return found;
end $$;

-- staff: put something on the players' screen for a game they can see the booking of
create or replace function public.room_screen_send(p_game text, p_booking uuid, p_state jsonb) returns bigint
language plpgsql security definer set search_path = public, pg_temp as $$
declare nv bigint;
begin
  if not public.is_staff() or not exists (select 1 from public.game_bookings b where b.id = p_booking
      and (public.sees_all_bookings() or public.my_booking(b.id, b.assigned_staff_ids, b.created_by_staff))) then
    raise exception 'You can''t send to this game''s screen';
  end if;
  if pg_column_size(p_state) > 60000 then raise exception 'That is too much for the screen'; end if;
  insert into public.room_now (game_id, booking_id, state) values (p_game, p_booking, p_state)
  on conflict (game_id) do update set booking_id = excluded.booking_id, state = excluded.state, v = room_now.v + 1
  returning v into nv;
  return nv;
end $$;

-- staff: save one changed part of a guide, without overwriting what someone else just changed
create or replace function public.game_guide_save(p_game text, p_part text, p_key text, p_value jsonb) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  if pg_column_size(p_value) > 60000 then raise exception 'That is too long to save'; end if;
  if p_part = 'look' then update public.game_guides set look = p_value, updated_at = now() where game_id = p_game;
  elsif p_part = 'words' then update public.game_guides set words = words || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  elsif p_part = 'own' then update public.game_guides set own = own || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  elsif p_part = 'pics' then update public.game_guides set pics = pics || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  else raise exception 'Unknown part'; end if;
  return found;
end $$;

-- owners, admins and managers: load a guide from its file. What staff changed (words, own, pics, look) is kept.
create or replace function public.game_guide_load(p_game text, p_name text, p_guide jsonb) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not (coalesce(public.is_admin_or_manager(), false) or coalesce(public.is_owner(), false)) then
    raise exception 'Only an owner, admin or manager can load a game guide';
  end if;
  insert into public.game_guides (game_id, name, guide) values (p_game, p_name, p_guide)
  on conflict (game_id) do update set name = excluded.name, guide = excluded.guide, updated_at = now();
  return true;
end $$;

revoke all on function public.room_screen_start(), public.room_screen_get(uuid, uuid, bigint), public.room_screen_link(text, text),
  public.room_screen_list(text), public.room_screen_unlink(uuid), public.room_screen_send(text, uuid, jsonb),
  public.game_guide_save(text, text, text, jsonb), public.game_guide_load(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.room_screen_start(), public.room_screen_get(uuid, uuid, bigint) to anon, authenticated;
grant execute on function public.room_screen_link(text, text), public.room_screen_list(text), public.room_screen_unlink(uuid),
  public.room_screen_send(text, uuid, jsonb), public.game_guide_save(text, text, text, jsonb),
  public.game_guide_load(text, text, jsonb) to authenticated;

-- 4. A private place for the box photos, picture clues and backgrounds. Staff open them with links that run out.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('game-guides', 'game-guides', false, 33554432, array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'])
on conflict (id) do nothing;
drop policy if exists game_guides_files_read on storage.objects;
drop policy if exists game_guides_files_add on storage.objects;
drop policy if exists game_guides_files_change on storage.objects;
create policy game_guides_files_read on storage.objects for select to authenticated
  using (bucket_id = 'game-guides' and (select public.is_staff()));
create policy game_guides_files_add on storage.objects for insert to authenticated
  with check (bucket_id = 'game-guides' and (select public.is_staff()));
create policy game_guides_files_change on storage.objects for update to authenticated
  using (bucket_id = 'game-guides' and (public.is_admin_or_manager() or public.is_owner()))
  with check (bucket_id = 'game-guides' and (public.is_admin_or_manager() or public.is_owner()));
