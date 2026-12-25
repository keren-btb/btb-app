-- PAST CUSTOMER CODE LOCK (26 Dec 2026) — Keren picked Option A and said "Build it" on 26 Dec 2026.
-- Past customer = no booking in the last 30 days or coming, not added in the last 30 days, no message in the last
-- 30 days and no open to-do. Their details, messages, old booking notes and Activity log entries open only for an owner
-- who has typed the 6-number code from their authenticator app in the last hour, on that login.
--
-- THIS FILE LEAVES THE LOCK OFF. Nothing is hidden until someone runs, on Keren's word:
--     select public.past_lock_switch(true);
-- To undo it completely (everything visible again, old booking notes put back):
--     select public.past_lock_switch(false);
--
-- Why the code is checked here and not with Supabase's own 2-step login: Supabase signs the person out of every other
-- device each time a code is typed (supabase/auth, InvalidateSessionsWithAALLessThan), which would log out the POS,
-- phones and the Android widgets every time past customers are opened. Same standard codes (RFC 6238), kept in Vault.

-- ── tables ──────────────────────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.past_lock_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default false,
  days int not null default 30 check (days between 7 and 3650),
  minutes int not null default 60 check (minutes between 5 and 720),
  changed_at timestamptz not null default now());
insert into public.past_lock_settings (id) values (true) on conflict do nothing;

create table if not exists public.past_lock_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  label text not null default 'Phone',
  secret_id uuid not null,              -- the shared secret itself is in Supabase Vault
  confirmed_at timestamptz,
  last_step bigint not null default 0,  -- a code can't be used twice
  created_at timestamptz not null default now());
create index if not exists past_lock_devices_user on public.past_lock_devices (user_id);

create table if not exists public.past_lock_unlocks (
  session_id uuid primary key, user_id uuid not null,
  opened_at timestamptz not null default now(), until timestamptz not null);

create table if not exists public.past_lock_tries (user_id uuid not null, at timestamptz not null default now());
create index if not exists past_lock_tries_user on public.past_lock_tries (user_id, at);

-- staff typed a past customer's exact email or phone while booking: they may link that one customer for an hour
create table if not exists public.past_lock_lookups (
  user_id uuid not null, client_id uuid not null references public.clients(id) on delete cascade,
  at timestamptz not null default now(), primary key (user_id, client_id));

-- names, phones and notes typed on past customers' old bookings are kept here instead of on the booking
create table if not exists public.booking_private (
  booking_id uuid primary key references public.game_bookings(id) on delete cascade,
  notes_when_booked text, staff_notes text, gm_notes text, name_of_special_person text, age_of_special_person text,
  venue_address text, venue_contact_phone text, deposit_ref text, photo_group_name text,
  moved_at timestamptz not null default now());

alter table public.past_lock_settings enable row level security;
alter table public.past_lock_devices  enable row level security;
alter table public.past_lock_unlocks  enable row level security;
alter table public.past_lock_tries    enable row level security;
alter table public.past_lock_lookups  enable row level security;
alter table public.booking_private    enable row level security;
revoke all on public.past_lock_settings, public.past_lock_devices, public.past_lock_unlocks, public.past_lock_tries,
  public.past_lock_lookups, public.booking_private from anon, authenticated;
grant select on public.booking_private to authenticated;
grant all on public.past_lock_settings, public.past_lock_devices, public.past_lock_unlocks, public.past_lock_tries,
  public.past_lock_lookups, public.booking_private to service_role;

-- ── small helpers used by the rules ─────────────────────────────────────────────────────────────────────────────────
create or replace function public.past_lock_on() returns boolean
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select enabled from public.past_lock_settings where id), false) $$;

create or replace function public.past_lock_since() returns date
language sql stable security definer set search_path to 'public' as $$
  select public.nz_today() - coalesce((select days from public.past_lock_settings where id), 30) $$;

create or replace function public.past_session_id() returns uuid
language sql stable set search_path to 'public' as $$
  select nullif(auth.jwt()->>'session_id', '')::uuid $$;

-- an owner who typed a right code on this login within the hour
create or replace function public.past_unlocked() returns boolean
language sql stable security definer set search_path to 'public' as $$
  select public.is_owner() and exists (
    select 1 from public.past_lock_unlocks u
     where u.session_id = public.past_session_id() and u.user_id = auth.uid() and u.until > now()) $$;

-- every customer who is NOT past
create or replace function public.past_open_client_ids() returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  select c.id from public.clients c where c.created_at >= public.past_lock_since()
  union
  select b.client_id from public.game_bookings b where b.client_id is not null and b.booking_date >= public.past_lock_since()
  union
  select i.client_id from public.client_interactions i
   where i.client_id is not null and (i.created_at >= public.past_lock_since() or (i.to_do and not coalesce(i.to_do_done, false))) $$;

create or replace function public.past_my_lookups() returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  select client_id from public.past_lock_lookups where user_id = auth.uid() and at > now() - interval '1 hour' $$;

-- may this Activity log entry be shown while the lock is on?
create or replace function public.past_log_visible(p_table text, p_row_id text, p_data jsonb, p_at timestamptz) returns boolean
language plpgsql stable security definer set search_path to 'public' as $$
declare cid uuid;
begin
  if p_table = 'emails' then return p_at >= public.past_lock_since(); end if;
  if p_table not in ('clients','client_interactions','game_bookings') then return true; end if;
  begin
    cid := nullif(case when p_table = 'clients' then p_row_id else p_data->>'client_id' end, '')::uuid;
  exception when others then cid := null; end;
  if cid is null then
    if p_table = 'game_bookings' then return coalesce(nullif(p_data->>'booking_date','')::date, p_at::date) >= public.past_lock_since(); end if;
    return p_at >= public.past_lock_since();
  end if;
  if not exists (select 1 from public.clients where id = cid) then return p_at >= public.past_lock_since(); end if; -- deleted
  return exists (select 1 from public.clients c where c.id = cid and c.created_at >= public.past_lock_since())
      or exists (select 1 from public.game_bookings b where b.client_id = cid and b.booking_date >= public.past_lock_since())
      or exists (select 1 from public.client_interactions i where i.client_id = cid
                  and (i.created_at >= public.past_lock_since() or (i.to_do and not coalesce(i.to_do_done, false))));
end $$;

-- ── the rules (each one does nothing while the lock is off) ─────────────────────────────────────────────────────────
drop policy if exists past_lock_clients on public.clients;
create policy past_lock_clients on public.clients as restrictive for all to authenticated
  using (not (select public.past_lock_on()) or (select public.past_unlocked())
         or created_at >= (select public.past_lock_since())
         or id in (select public.past_open_client_ids()));

drop policy if exists past_lock_messages on public.client_interactions;
create policy past_lock_messages on public.client_interactions as restrictive for all to authenticated
  using (not (select public.past_lock_on()) or (select public.past_unlocked()) or client_id is null
         or created_at >= (select public.past_lock_since())
         or client_id in (select public.past_open_client_ids()))
  -- a message can't be added to a past customer (which would open them) unless their exact email or phone was typed
  with check (not (select public.past_lock_on()) or (select public.past_unlocked()) or client_id is null
         or client_id in (select public.past_open_client_ids())
         or client_id in (select public.past_my_lookups()));

drop policy if exists past_lock_activity on public.activity_log;
create policy past_lock_activity on public.activity_log as restrictive for select to authenticated
  using (not (select public.past_lock_on()) or (select public.past_unlocked())
         or public.past_log_visible(table_name, row_id, row_data, at));

drop policy if exists booking_private_read on public.booking_private;
create policy booking_private_read on public.booking_private for select to authenticated
  using ((select public.sees_all_bookings()) and not (select public.is_front_desk_login())
         and (not (select public.past_lock_on()) or (select public.past_unlocked())
              or exists (select 1 from public.game_bookings b where b.id = booking_id
                          and b.client_id in (select public.past_open_client_ids()))));

-- a staff login can't open a past customer by putting a booking on them, unless their exact email or phone was typed
create or replace function public.guard_past_client_booking() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if coalesce(auth.role(), '') <> 'authenticated' or new.client_id is null then return new; end if;
  if tg_op = 'UPDATE' and new.client_id is not distinct from old.client_id
     and new.booking_date is not distinct from old.booking_date then return new; end if;
  if not public.past_lock_on() or public.past_unlocked() then return new; end if;
  if exists (select 1 from public.past_open_client_ids() x where x = new.client_id)
     or exists (select 1 from public.past_my_lookups() x where x = new.client_id) then return new; end if;
  raise exception 'This is a past customer, so they are locked. Type their exact phone or email on the booking, or ask Keren or Joolz to unlock past customers.' using errcode = 'P0001';
end $$;
drop trigger if exists before_past_client_guard on public.game_bookings;
create trigger before_past_client_guard before insert or update of client_id, booking_date on public.game_bookings
  for each row execute function public.guard_past_client_booking();

-- ── codes from an authenticator app ─────────────────────────────────────────────────────────────────────────────────
create or replace function public._past_b32(p bytea) returns text
language plpgsql immutable set search_path to 'public' as $$
declare a text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; bits text := ''; r text := ''; i int;
begin
  for i in 0..length(p)-1 loop bits := bits || get_byte(p, i)::bit(8)::text; end loop;
  while length(bits) % 5 <> 0 loop bits := bits || '0'; end loop;
  for i in 0..(length(bits)/5)-1 loop r := r || substr(a, substr(bits, i*5+1, 5)::bit(5)::int + 1, 1); end loop;
  return r;
end $$;

create or replace function public._past_totp(p_secret bytea, p_step bigint) returns text
language plpgsql immutable set search_path to 'public', 'extensions' as $$
declare h bytea := extensions.hmac(int8send(p_step), p_secret, 'sha1'); o int := get_byte(h, 19) & 15; n bigint;
begin
  n := ((get_byte(h, o) & 127)::bigint << 24) | (get_byte(h, o+1) << 16) | (get_byte(h, o+2) << 8) | get_byte(h, o+3);
  return lpad((n % 1000000)::text, 6, '0');
end $$;

-- checks a code against this person's devices. Wrong codes are counted: 5 in 15 minutes or 20 in a day, then wait.
create or replace function public._past_check_code(p_code text, p_device uuid) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare uid uuid := auth.uid(); d record; s bytea; st bigint := floor(extract(epoch from clock_timestamp())/30)::bigint; k int; n15 int; n24 int;
  code text := regexp_replace(coalesce(p_code,''), '\s', '', 'g');
begin
  perform pg_advisory_xact_lock(hashtextextended('past_lock:' || uid::text, 0));
  select count(*) filter (where at > now() - interval '15 minutes'), count(*) into n15, n24
    from public.past_lock_tries where user_id = uid and at > now() - interval '24 hours';
  if n15 >= 5 then return json_build_object('ok', false, 'wait', true, 'msg', 'Too many wrong codes. Wait 15 minutes, then try again.'); end if;
  if n24 >= 20 then return json_build_object('ok', false, 'wait', true, 'msg', 'Too many wrong codes today. Try again tomorrow.'); end if;
  if code !~ '^[0-9]{6}$' then return json_build_object('ok', false, 'msg', 'Type the 6 numbers from your authenticator app.'); end if;
  for d in select * from public.past_lock_devices where user_id = uid
             and ((p_device is null and confirmed_at is not null) or id = p_device) for update loop
    select decode(decrypted_secret, 'hex') into s from vault.decrypted_secrets where id = d.secret_id;
    if s is null then continue; end if;
    for k in -1..1 loop
      if st + k > d.last_step and public._past_totp(s, st + k) = code then
        update public.past_lock_devices set last_step = st + k, confirmed_at = coalesce(confirmed_at, now()) where id = d.id;
        delete from public.past_lock_tries where user_id = uid;
        return json_build_object('ok', true, 'device', d.id);
      end if;
    end loop;
  end loop;
  insert into public.past_lock_tries (user_id) values (uid);
  delete from public.past_lock_tries where at < now() - interval '2 days';
  return json_build_object('ok', false, 'msg', case when n15 >= 4 then 'Wrong code. That was 5 wrong codes, so wait 15 minutes.'
    else 'That code didn''t work. Check it is the newest one and try again.' end);
end $$;

create or replace function public._past_open_now(p_how text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare sid uuid := public.past_session_id(); u timestamptz; mins int; nm text;
begin
  if sid is null then return json_build_object('ok', false, 'msg', 'Please sign out and sign in again, then try once more.'); end if;
  select minutes into mins from public.past_lock_settings where id;
  u := now() + make_interval(mins => mins);
  insert into public.past_lock_unlocks (session_id, user_id, until) values (sid, auth.uid(), u)
    on conflict (session_id) do update set user_id = excluded.user_id, opened_at = now(), until = excluded.until;
  delete from public.past_lock_unlocks where until < now() - interval '30 days';
  select name into nm from public.staff where user_role_id = auth.uid() limit 1;
  insert into public.activity_log (user_id, staff_id, who, via, table_name, row_id, action, row_data)
    values (auth.uid(), public.my_staff_id(), coalesce(nm,'Owner'), 'login', 'past_customers', null, 'unlocked', jsonb_build_object('name', p_how));
  return json_build_object('ok', true, 'until', u);
end $$;

create or replace function public.past_lock_status() returns json
language sql stable security definer set search_path to 'public' as $$
  select case when public.current_user_role() is null then null else json_build_object(
    'enabled', public.past_lock_on(),
    'owner', public.is_owner(),
    'unlocked', public.past_unlocked(),
    'until', (select u.until from public.past_lock_unlocks u where u.session_id = public.past_session_id() and u.user_id = auth.uid() and u.until > now()),
    'days', (select days from public.past_lock_settings where id),
    'minutes', (select minutes from public.past_lock_settings where id),
    'locked', case when public.sees_all_bookings() then (select count(*) from public.clients c where c.id not in (select public.past_open_client_ids())) end,
    'devices', case when public.is_owner() then coalesce((select json_agg(json_build_object('id', d.id, 'label', d.label, 'added', d.confirmed_at) order by d.confirmed_at)
        from public.past_lock_devices d where d.user_id = auth.uid() and d.confirmed_at is not null), '[]'::json) end) end $$;

-- first device: only while the lock is off (so a stolen password can't set up its own code later).
-- more devices: only after typing a code from one already set up.
create or replace function public.past_lock_add_device(p_label text) returns json
language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare uid uuid := auth.uid(); n int; sec bytea; sid uuid; did uuid := gen_random_uuid(); lb text; b32 text; nm text;
begin
  if uid is null or not public.is_owner() then return json_build_object('ok', false, 'msg', 'Only Keren and Joolz can set up a code.'); end if;
  perform pg_advisory_xact_lock(hashtextextended('past_lock:' || uid::text, 0));
  select count(*) into n from public.past_lock_devices where user_id = uid and confirmed_at is not null;
  if n = 0 and public.past_lock_on() then
    return json_build_object('ok', false, 'msg', 'The lock is already on, so a first code can''t be set up here. Ask the other owner, or Claude, to help.');
  end if;
  if n > 0 and not public.past_unlocked() then return json_build_object('ok', false, 'msg', 'Type a code from your first device before adding another one.'); end if;
  if n >= 4 then return json_build_object('ok', false, 'msg', 'You already have 4 devices. Remove one first.'); end if;
  delete from vault.secrets where id in (select secret_id from public.past_lock_devices where user_id = uid and confirmed_at is null);
  delete from public.past_lock_devices where user_id = uid and confirmed_at is null; -- set-ups never finished
  sec := extensions.gen_random_bytes(20);
  lb := left(coalesce(nullif(btrim(p_label), ''), 'Phone'), 40);
  sid := vault.create_secret(encode(sec, 'hex'), 'past_lock_' || did::text, 'Past customer lock code');
  insert into public.past_lock_devices (id, user_id, label, secret_id) values (did, uid, lb, sid);
  b32 := public._past_b32(sec);
  select regexp_replace(name, '[^A-Za-z0-9]', '', 'g') into nm from public.staff where user_role_id = uid limit 1;
  return json_build_object('ok', true, 'id', did, 'key', b32,
    'uri', 'otpauth://totp/BtB%20past%20customers:' || coalesce(nullif(nm,''), 'Owner') || '?secret=' || b32 || '&issuer=BtB%20past%20customers');
end $$;

create or replace function public.past_lock_confirm_device(p_id uuid, p_code text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare r json; n int;
begin
  if auth.uid() is null or not public.is_owner() then return json_build_object('ok', false, 'msg', 'Only Keren and Joolz can set up a code.'); end if;
  select count(*) into n from public.past_lock_devices where user_id = auth.uid() and confirmed_at is not null;
  if (n = 0 and public.past_lock_on()) or (n > 0 and not public.past_unlocked()) then
    return json_build_object('ok', false, 'msg', 'Please start the set-up again.'); end if;
  if not exists (select 1 from public.past_lock_devices where id = p_id and user_id = auth.uid() and confirmed_at is null
                  and created_at > now() - interval '1 hour') then
    return json_build_object('ok', false, 'msg', 'This set-up has run out. Close it and start again.'); end if;
  r := public._past_check_code(p_code, p_id);
  if (r->>'ok')::boolean then return public._past_open_now('Set up a code on a new device'); end if;
  return r;
end $$;

create or replace function public.past_lock_unlock(p_code text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare r json;
begin
  if auth.uid() is null or not public.is_owner() then return json_build_object('ok', false, 'msg', 'Only Keren and Joolz can unlock past customers.'); end if;
  if not exists (select 1 from public.past_lock_devices where user_id = auth.uid() and confirmed_at is not null) then
    return json_build_object('ok', false, 'msg', 'You have no code set up yet.'); end if;
  r := public._past_check_code(p_code, null);
  if (r->>'ok')::boolean then return public._past_open_now('Unlocked past customers'); end if;
  return r;
end $$;

create or replace function public.past_lock_lock() returns json
language plpgsql security definer set search_path to 'public' as $$
begin
  delete from public.past_lock_unlocks where session_id = public.past_session_id() and user_id = auth.uid();
  return json_build_object('ok', true);
end $$;

create or replace function public.past_lock_remove_device(p_id uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare sid uuid; n int;
begin
  if not public.past_unlocked() then return json_build_object('ok', false, 'msg', 'Type your code first.'); end if;
  select count(*) into n from public.past_lock_devices where user_id = auth.uid() and confirmed_at is not null;
  if n <= 1 then return json_build_object('ok', false, 'msg', 'This is your only device. Add another one before removing it.'); end if;
  delete from public.past_lock_devices where id = p_id and user_id = auth.uid() returning secret_id into sid;
  if sid is null then return json_build_object('ok', false, 'msg', 'That device was not found.'); end if;
  delete from vault.secrets where id = sid;
  return json_build_object('ok', true);
end $$;

-- ── find an existing customer by exact email or phone, so staff bookings don't make doubles ─────────────────────────
-- Gives back the customer's id only, never their details. 20 past customers an hour per login.
create or replace function public.past_phone(p text) returns text
language sql immutable set search_path to 'public' as $$
  select nullif(regexp_replace(regexp_replace(regexp_replace(btrim(coalesce(p,'')), '^(\+\s*64|0064)\s*\(?0?\)?', '0'), '\D', '', 'g'), '^00+', '0'), '') $$;

create or replace function public.staff_find_client_id(p_email text, p_phone text) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare e text := nullif(lower(btrim(coalesce(p_email,''))), ''); ph text := public.past_phone(p_phone); cid uuid; past boolean; n int;
begin
  if public.current_user_role() is null then raise exception 'Staff login required' using errcode = '42501'; end if;
  if e is null and (ph is null or length(ph) < 7) then return null; end if;
  select c.id into cid from public.clients c
   where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
   order by (c.id in (select public.past_open_client_ids())) desc, c.created_at limit 1;
  if cid is null then return null; end if;
  past := public.past_lock_on() and not public.past_unlocked() and not exists (select 1 from public.past_open_client_ids() x where x = cid);
  if past then
    select count(*) into n from public.past_lock_lookups where user_id = auth.uid() and at > now() - interval '1 hour' and client_id <> cid;
    if n >= 20 then raise exception 'Too many past customers looked up in the last hour. Please try again later, or ask Keren or Joolz.' using errcode = 'P0001'; end if;
    insert into public.past_lock_lookups (user_id, client_id) values (auth.uid(), cid)
      on conflict (user_id, client_id) do update set at = now();
    delete from public.past_lock_lookups where at < now() - interval '30 days';
  end if;
  return cid;
end $$;

-- ── "Played before" on a booking: past games and the notes about the group, never a phone or email ──────────────────
create or replace function public.booking_history(p_ids uuid[]) returns table (booking_id uuid, times int, games json, client_notes text)
language sql stable security definer set search_path to 'public' as $$
  select b.id, count(p.id)::int,
    coalesce(json_agg(json_build_object('date', p.booking_date, 'game', p.game_name, 'players', coalesce(p.players_actual, p.players_booked),
      'time_taken', p.time_taken, 'clues', p.clues_given,
      'notes', nullif(concat_ws(' / ', nullif(btrim(v.gm_notes), ''), nullif(btrim(p.gm_notes), '')), '')) order by p.booking_date desc)
      filter (where p.id is not null), '[]'::json),
    nullif(btrim(c.notes), '')
  from public.game_bookings b
  join public.clients c on c.id = b.client_id
  left join public.game_bookings p on p.client_id = b.client_id and p.id <> b.id and p.booking_date < b.booking_date
       and p.booking_date < public.nz_today() and p.status in ('confirmed','completed') and not coalesce(p.no_show, false)
  left join public.booking_private v on v.booking_id = p.id
  where b.id = any(p_ids[1:300]) and b.booking_date >= public.nz_today() - 7
    and (public.sees_all_bookings() or public.my_booking(b.id, b.assigned_staff_ids, b.created_by_staff))
    and (not public.is_front_desk_login() or public.fd_booking_in_window(b.id))
  group by b.id, c.notes
  having count(p.id) > 0 or nullif(btrim(c.notes), '') is not null $$;

-- ── moving names and notes off past customers' old bookings (and back) ──────────────────────────────────────────────
create or replace function public._past_join_notes(a text, b text) returns text
language plpgsql immutable set search_path to 'public' as $$ -- staff_notes: two JSON lists into one
begin
  return coalesce(nullif(btrim(coalesce(a,'')), ''), '[]')::jsonb || coalesce(nullif(btrim(coalesce(b,'')), ''), '[]')::jsonb;
exception when others then return concat_ws(' ', a, b); end $$;

create or replace function public.past_lock_tidy() returns json
language plpgsql security definer set search_path to 'public' as $$
declare moved int := 0; back int := 0; lock_is_on boolean := public.past_lock_on(); since date := public.past_lock_since();
begin
  perform pg_advisory_xact_lock(hashtextextended('past_lock_tidy', 0));
  perform set_config('btb.skip_activity', 'on', true); -- not something a person did: keep it out of the Activity log
  -- put back: lock off, or the customer has come back
  with b as (
    update public.game_bookings g set
      notes_when_booked = nullif(concat_ws(' ', nullif(p.notes_when_booked,''), nullif(g.notes_when_booked,'')), ''),
      staff_notes = public._past_join_notes(p.staff_notes, g.staff_notes),
      gm_notes = nullif(concat_ws(E'\n', nullif(p.gm_notes,''), nullif(g.gm_notes,'')), ''),
      name_of_special_person = coalesce(nullif(g.name_of_special_person,''), p.name_of_special_person),
      age_of_special_person = coalesce(nullif(g.age_of_special_person,''), p.age_of_special_person),
      venue_address = coalesce(nullif(g.venue_address,''), p.venue_address),
      venue_contact_phone = coalesce(nullif(g.venue_contact_phone,''), p.venue_contact_phone),
      deposit_ref = coalesce(nullif(g.deposit_ref,''), p.deposit_ref),
      photo_group_name = coalesce(nullif(g.photo_group_name,''), p.photo_group_name)
    from public.booking_private p
    where p.booking_id = g.id and (not lock_is_on or g.booking_date >= since or g.client_id in (select public.past_open_client_ids()))
    returning g.id)
  select count(*) into back from b;
  delete from public.booking_private p using public.game_bookings g
   where p.booking_id = g.id and (not lock_is_on or g.booking_date >= since or g.client_id in (select public.past_open_client_ids()));
  -- move away: the customer is past (or an old booking with no customer attached)
  if lock_is_on then
    create temp table _mv on commit drop as
      select g.id, g.notes_when_booked, g.staff_notes, g.gm_notes, g.name_of_special_person, g.age_of_special_person,
             g.venue_address, g.venue_contact_phone, g.deposit_ref, g.photo_group_name
        from public.game_bookings g
       where g.booking_date < since and (g.client_id is null or g.client_id not in (select public.past_open_client_ids()))
         and (coalesce(g.notes_when_booked,'') <> '' or coalesce(btrim(g.staff_notes),'') not in ('','[]') or coalesce(g.gm_notes,'') <> ''
           or coalesce(g.name_of_special_person,'') <> '' or coalesce(g.age_of_special_person,'') <> '' or coalesce(g.venue_address,'') <> ''
           or coalesce(g.venue_contact_phone,'') <> '' or coalesce(g.deposit_ref,'') <> '' or coalesce(g.photo_group_name,'') <> '');
    insert into public.booking_private as p (booking_id, notes_when_booked, staff_notes, gm_notes, name_of_special_person,
        age_of_special_person, venue_address, venue_contact_phone, deposit_ref, photo_group_name)
      select * from _mv
      on conflict (booking_id) do update set
        notes_when_booked = nullif(concat_ws(' ', nullif(p.notes_when_booked,''), nullif(excluded.notes_when_booked,'')), ''),
        staff_notes = public._past_join_notes(p.staff_notes, excluded.staff_notes),
        gm_notes = nullif(concat_ws(E'\n', nullif(p.gm_notes,''), nullif(excluded.gm_notes,'')), ''),
        name_of_special_person = coalesce(nullif(excluded.name_of_special_person,''), p.name_of_special_person),
        age_of_special_person = coalesce(nullif(excluded.age_of_special_person,''), p.age_of_special_person),
        venue_address = coalesce(nullif(excluded.venue_address,''), p.venue_address),
        venue_contact_phone = coalesce(nullif(excluded.venue_contact_phone,''), p.venue_contact_phone),
        deposit_ref = coalesce(nullif(excluded.deposit_ref,''), p.deposit_ref),
        photo_group_name = coalesce(nullif(excluded.photo_group_name,''), p.photo_group_name);
    update public.game_bookings g set notes_when_booked = null, staff_notes = '[]', gm_notes = null, name_of_special_person = null,
        age_of_special_person = null, venue_address = null, venue_contact_phone = null, deposit_ref = null, photo_group_name = null
      from _mv where g.id = _mv.id;
    get diagnostics moved = row_count;
    drop table _mv;
  end if;
  perform set_config('btb.skip_activity', '', true);
  return json_build_object('on', lock_is_on, 'moved', moved, 'put_back', back);
end $$;

-- on/off: run by Claude on Keren's word, never by a login. Won't switch on until both owners have a working code.
create or replace function public.past_lock_switch(p_on boolean) returns json
language plpgsql security definer set search_path to 'public' as $$
declare missing text;
begin
  if p_on then
    select string_agg(s.name, ', ') into missing from public.staff s
     where s.is_owner and coalesce(s.active, true)
       and not exists (select 1 from public.past_lock_devices d where d.user_id = s.user_role_id and d.confirmed_at is not null);
    if missing is not null then raise exception 'Not switched on: no code set up yet for %', missing; end if;
  end if;
  update public.past_lock_settings set enabled = p_on, changed_at = now() where id;
  return public.past_lock_tidy();
end $$;

-- ── who may run what ────────────────────────────────────────────────────────────────────────────────────────────────
do $$ declare f text; begin
  foreach f in array array['past_lock_on()','past_lock_since()','past_session_id()','past_unlocked()','past_open_client_ids()','past_my_lookups()',
    'past_log_visible(text,text,jsonb,timestamptz)','past_lock_status()','past_lock_add_device(text)','past_lock_confirm_device(uuid,text)',
    'past_lock_unlock(text)','past_lock_lock()','past_lock_remove_device(uuid)','staff_find_client_id(text,text)','booking_history(uuid[])'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated, service_role';
  end loop;
  foreach f in array array['_past_b32(bytea)','_past_totp(bytea,bigint)','_past_check_code(text,uuid)','_past_open_now(text)','past_phone(text)',
    '_past_join_notes(text,text)','past_lock_tidy()','past_lock_switch(boolean)','guard_past_client_booking()'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;

-- ── Activity log: skip the lock's own nightly tidy-up (one line added at the top of log_activity, rest unchanged) ───
do $$ declare d text; begin
  d := pg_get_functiondef('public.log_activity()'::regprocedure);
  if position('btb.skip_activity' in d) = 0 then
    d := regexp_replace(d, E'\nbegin\r?\n', E'\nbegin\n  if current_setting(''btb.skip_activity'', true) = ''on'' then return null; end if; -- 26 Dec 2026: past customer lock tidy-up\n');
    execute d;
  end if;
end $$;

-- every night at 1:40/2:40 am NZ: customers who have become past since yesterday, and ones who have come back
select cron.schedule('past-lock-tidy', '40 13 * * *', 'select public.past_lock_tidy()');
