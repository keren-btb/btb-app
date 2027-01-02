-- SIGN-IN CODE FOR ADMINS (2 Jan 2027). Keren picked Option A: sign in as usual, type 6 numbers from a phone app, and a
-- remembered phone or computer isn't asked again for a while (90 days to start with). Made to be easy for Joolz.
--
-- THIS FILE LEAVES IT OFF. Nobody is asked for anything until someone runs, on Keren's word, for one person or for everybody:
--     select public.two_step_switch(true, 'Keren');      -- one person (the name on their staff record)
--     select public.two_step_switch(true);               -- every admin login
-- To turn it off again (this is also the way back in if nobody can get a code: Supabase > SQL Editor):
--     select public.two_step_switch(false, 'Keren');     or, for everybody:    select public.two_step_switch(false);
-- To take it out completely: sql/2027-01-02_sign_in_code_undo.sql
--
-- How it is enforced: every request to the database through the web address first runs two_step_guard(). A login that needs a
-- code and hasn't given one is refused there, whatever page or program asks. Files (storage) and live updates have the same
-- check as a rule, and the staff edge functions ask two_step_ok(). Staff and front desk logins are never asked.
-- The phone's codes are the ones already used for past customers (past_lock_devices), so each person sets up once.

-- ── tables (no login can read or write these directly) ──────────────────────────────────────────────────────────────
create table if not exists public.two_step_settings (
  id boolean primary key default true check (id),
  everyone boolean not null default false,
  days int not null default 90 check (days between 1 and 365),     -- how long a remembered phone or computer isn't asked
  changed_at timestamptz not null default now());
insert into public.two_step_settings (id) values (true) on conflict do nothing;

create table if not exists public.two_step_people (               -- switched on for one person at a time
  user_id uuid primary key, required boolean not null default true, changed_at timestamptz not null default now());

create table if not exists public.two_step_known (                -- remembered phones and computers
  id uuid primary key default gen_random_uuid(), user_id uuid not null,
  token_hash bytea not null unique,                                -- the token itself is only on that phone or computer
  label text not null default 'This device', added_at timestamptz not null default now(),
  until timestamptz not null, last_used timestamptz not null default now());
create index if not exists two_step_known_user on public.two_step_known (user_id);

create table if not exists public.two_step_sessions (             -- sign-ins that have given a code (or are on a remembered device)
  session_id uuid primary key, user_id uuid not null, until timestamptz not null,
  known_id uuid references public.two_step_known(id) on delete cascade,   -- forgetting a device ends its sign-ins too
  code_at timestamptz,                                             -- when a code was last typed on this sign-in
  how text not null default 'code');
create index if not exists two_step_sessions_user on public.two_step_sessions (user_id);
create index if not exists two_step_sessions_known on public.two_step_sessions (known_id);

create table if not exists public.two_step_tries (user_id uuid not null, at timestamptz not null default now());
create index if not exists two_step_tries_user on public.two_step_tries (user_id, at);

create table if not exists public.two_step_help (                 -- 6 numbers one owner reads out to someone who can't get a code
  id uuid primary key default gen_random_uuid(), for_user uuid not null, by_user uuid not null,
  code_hash text not null, until timestamptz not null, tries int not null default 0, used_at timestamptz);
create index if not exists two_step_help_for on public.two_step_help (for_user, until);

create table if not exists public.two_step_password (             -- this login may change its own password or email, for a minute
  user_id uuid primary key, until timestamptz not null);

do $$ declare t text; begin
  foreach t in array array['two_step_settings','two_step_people','two_step_known','two_step_sessions','two_step_tries','two_step_help','two_step_password'] loop
    execute 'alter table public.' || t || ' enable row level security';
    execute 'revoke all on public.' || t || ' from anon, authenticated';
    execute 'grant all on public.' || t || ' to service_role';
  end loop;
end $$;

-- what the entry is called in the phone app: Keren's earlier set-ups say 'BtB past customers', new ones say 'BtB app'
alter table public.past_lock_devices add column if not exists entry text not null default 'BtB past customers';

-- ── who is asked, and who has given a code ──────────────────────────────────────────────────────────────────────────
create or replace function public._two_step_admin(p_user uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.user_roles r where r.id = p_user and r.role = 'admin')
      or exists (select 1 from public.staff s where s.user_role_id = p_user and s.is_owner) $$;

create or replace function public._two_step_required(p_user uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select p_user is not null
     and ((select s.everyone from public.two_step_settings s where s.id) is true
          or exists (select 1 from public.two_step_people p where p.user_id = p_user and p.required))
     and public._two_step_admin(p_user) $$;

-- May this sign-in go ahead? True for everybody who isn't asked for a code.
create or replace function public.two_step_ok() returns boolean
language sql stable security definer set search_path to '' as $$
  select not public._two_step_required((select auth.uid()))
      or exists (select 1 from public.two_step_sessions t
                  where t.session_id = public.past_session_id() and t.user_id = (select auth.uid()) and t.until > now()) $$;

-- a code typed on this sign-in in the last 15 minutes: needed to add or remove a phone, or to help someone else in
create or replace function public._two_step_fresh() returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.two_step_sessions t
                  where t.session_id = public.past_session_id() and t.user_id = (select auth.uid())
                    and t.until > now() and t.code_at > now() - interval '15 minutes') $$;

-- The guard. Runs before every request to the database's web address (set as pgrst.db_pre_request below).
create or replace function public.two_step_guard() returns void
language plpgsql stable security definer set search_path to '' as $$
begin
  if coalesce(nullif(current_setting('request.jwt.claims', true), '')::json->>'role', '') <> 'authenticated' then return; end if;
  if public.two_step_ok() then return; end if;
  -- the few things a sign-in may ask before it has given its code; each one only answers about that login itself
  if coalesce(current_setting('request.path', true), '')
     ~ '(^|/)rpc/(my_login|two_step_ok|two_step_status|two_step_known_device|two_step_enter)$' then return; end if;
  raise sqlstate 'PT403' using message = 'This login needs its 6-number sign-in code.', hint = 'btb_sign_in_code';
end $$;

-- ── small helpers ───────────────────────────────────────────────────────────────────────────────────────────────────
create or replace function public._two_step_name(p_user uuid) returns text
language sql stable security definer set search_path to '' as $$
  select coalesce((select s.name from public.staff s where s.user_role_id = p_user order by s.active desc nulls last limit 1),
                  (select r.name from public.user_roles r where r.id = p_user), 'Admin') $$;

create or replace function public._two_step_log(p_what text, p_for uuid default null) returns void
language plpgsql security definer set search_path to '' as $$
begin
  insert into public.activity_log (user_id, staff_id, who, via, table_name, row_id, action, row_data)
    values (auth.uid(), (select s.id from public.staff s where s.user_role_id = auth.uid() limit 1),
            public._two_step_name(auth.uid()), 'login', 'sign_in_code', null, 'changed',
            jsonb_build_object('name', p_what || coalesce(' (' || public._two_step_name(p_for) || ')', '')));
end $$;

-- When a sign-in's code runs out: always at 4 in the morning NZ time, so the box never comes up in the middle of a game.
-- 1 = tomorrow morning (a device that isn't remembered), 90 = a remembered one
create or replace function public._two_step_until(p_days int) returns timestamptz
language sql stable set search_path to '' as $$
  select ((now() at time zone 'Pacific/Auckland')::date + p_days + time '04:00') at time zone 'Pacific/Auckland' $$;

-- marks this sign-in as having given its code, and remembers the device when asked to
create or replace function public._two_step_pass(p_how text, p_remember boolean, p_label text) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); sid uuid := public.past_session_id(); d int; u timestamptz; tok text; kid uuid;
begin
  if sid is null then return json_build_object('ok', false, 'msg', 'Please sign out and sign in again, then try once more.'); end if;
  select days into d from public.two_step_settings where id;
  -- already on a remembered device (a code typed again, say to add a phone): keep that, only note the new code
  select t.known_id, t.until into kid, u from public.two_step_sessions t
    where t.session_id = sid and t.user_id = uid and t.until > now() and t.known_id is not null;
  if kid is null or coalesce(p_remember, false) then
    if coalesce(p_remember, false) then
      if kid is not null then delete from public.two_step_known where id = kid; end if;   -- remembered afresh, with a new token
      tok := encode(extensions.gen_random_bytes(32), 'hex');
      u := public._two_step_until(d);
      insert into public.two_step_known (user_id, token_hash, label, until)
        values (uid, extensions.digest(tok, 'sha256'), left(coalesce(nullif(btrim(p_label), ''), 'A phone or computer'), 60), u) returning id into kid;
    else
      u := public._two_step_until(1);
    end if;
  end if;
  insert into public.two_step_sessions (session_id, user_id, until, known_id, code_at, how) values (sid, uid, u, kid, now(), p_how)
    on conflict (session_id) do update set user_id = excluded.user_id, until = excluded.until, known_id = excluded.known_id,
      code_at = excluded.code_at, how = excluded.how;
  delete from public.two_step_sessions where until < now() - interval '30 days';
  delete from public.two_step_known where until < now() - interval '30 days';
  return json_build_object('ok', true, 'until', u, 'token', tok, 'how', p_how);
end $$;

-- ── what the pages ask ──────────────────────────────────────────────────────────────────────────────────────────────
-- Before the code is given this says only what the code box needs. Afterwards, everything on the Sign-in code screen.
create or replace function public.two_step_status() returns json
language plpgsql stable security definer set search_path to '' as $$
declare uid uuid := auth.uid(); own boolean; okay boolean; req boolean; base jsonb; st record;
begin
  if uid is null or not public._two_step_admin(uid) then return null; end if;
  own := exists (select 1 from public.staff s where s.user_role_id = uid and s.is_owner);
  req := public._two_step_required(uid); okay := public.two_step_ok();
  select days into st from public.two_step_settings where id;
  base := jsonb_build_object('on', req, 'ok', okay, 'days', st.days,
    'setup', exists (select 1 from public.past_lock_devices d where d.user_id = uid and d.confirmed_at is not null),
    'entries', (select coalesce(jsonb_agg(distinct d.entry), '[]') from public.past_lock_devices d where d.user_id = uid and d.confirmed_at is not null),
    -- owners who can read out 6 numbers if the phone is lost
    'helpers', (select coalesce(jsonb_agg(s.name order by s.name), '[]') from public.staff s
                 where s.is_owner and coalesce(s.active, true) and s.user_role_id is not null and s.user_role_id <> uid));
  if not okay then return base; end if;
  return base || jsonb_build_object('owner', own, 'name', public._two_step_name(uid), 'fresh', public._two_step_fresh(),
    'past', public.past_lock_on(),
    -- is the guard in place? (pgrst.db_pre_request on the login Supabase's web address uses)
    'guard', exists (select 1 from pg_catalog.pg_roles r, unnest(r.rolconfig) c where r.rolname = 'authenticator' and c = 'pgrst.db_pre_request=public.two_step_guard'),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'label', d.label, 'added', d.confirmed_at, 'entry', d.entry) order by d.confirmed_at), '[]')
                  from public.past_lock_devices d where d.user_id = uid and d.confirmed_at is not null),
    'known', (select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'label', k.label, 'added', k.added_at, 'until', k.until, 'used', k.last_used,
                  'this', exists (select 1 from public.two_step_sessions t where t.known_id = k.id and t.session_id = public.past_session_id())) order by k.last_used desc), '[]')
                from public.two_step_known k where k.user_id = uid and k.until > now()),
    -- the Android home screen widgets sign in by themselves and have no code box, so they are let in from here
    'widgets', (select coalesce(jsonb_agg(w order by w->>'used' desc), '[]') from (
                  select jsonb_build_object('id', a.id, 'used', greatest(coalesce(a.refreshed_at at time zone 'UTC', a.created_at), a.created_at),
                           'ok', exists (select 1 from public.two_step_sessions t where t.session_id = a.id and t.user_id = uid and t.until > now())) w
                    from auth.sessions a where a.user_id = uid and a.user_agent ilike 'Dalvik/%'
                     and coalesce(a.refreshed_at at time zone 'UTC', a.created_at) > now() - interval '7 days'
                    order by coalesce(a.refreshed_at at time zone 'UTC', a.created_at) desc limit 5) x),
    'people', case when own then (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', public._two_step_name(r.id),
                    'on', public._two_step_required(r.id),
                    'setup', exists (select 1 from public.past_lock_devices d where d.user_id = r.id and d.confirmed_at is not null),
                    'known', (select count(*) from public.two_step_known k where k.user_id = r.id and k.until > now())) order by r.name), '[]')
                  from public.user_roles r where r.id <> uid and public._two_step_admin(r.id)) end);
end $$;

-- a remembered phone or computer signing in again: no code needed
create or replace function public.two_step_known_device(p_token text) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); sid uuid := public.past_session_id(); k record;
begin
  if uid is null or sid is null or length(coalesce(p_token, '')) <> 64 then return json_build_object('ok', false); end if;
  select * into k from public.two_step_known where token_hash = extensions.digest(p_token, 'sha256') and user_id = uid;
  if not found then return json_build_object('ok', false, 'why', 'forgotten'); end if;
  if k.until <= now() then return json_build_object('ok', false, 'why', 'run_out'); end if;
  update public.two_step_known set last_used = now() where id = k.id;
  insert into public.two_step_sessions (session_id, user_id, until, known_id, how) values (sid, uid, k.until, k.id, 'remembered')
    on conflict (session_id) do update set user_id = excluded.user_id, until = excluded.until, known_id = excluded.known_id, how = excluded.how;
  return json_build_object('ok', true, 'until', k.until);
end $$;

-- the 6 numbers: from the phone app, or the ones another owner read out. 5 wrong in 15 minutes or 20 in a day, then wait.
create or replace function public.two_step_enter(p_code text, p_remember boolean default false, p_label text default null) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); code text := regexp_replace(coalesce(p_code, ''), '\s', '', 'g'); h record; d record; s bytea;
  st bigint := floor(extract(epoch from clock_timestamp()) / 30)::bigint; k int; n15 int; n24 int; wrong_help boolean := false;
begin
  if uid is null or not public._two_step_admin(uid) then return json_build_object('ok', false, 'msg', 'This login doesn''t use a sign-in code.'); end if;
  if code !~ '^[0-9]{6}$' then return json_build_object('ok', false, 'msg', 'Type all 6 numbers.'); end if;
  perform pg_advisory_xact_lock(hashtextextended('past_lock:' || uid::text, 0));
  -- numbers read out by another owner: last 15 minutes, work once, 5 tries
  select * into h from public.two_step_help where for_user = uid and used_at is null and until > now() and tries < 5 order by until desc limit 1;
  if found then
    if h.code_hash = extensions.crypt(code, h.code_hash) then
      update public.two_step_help set used_at = now() where id = h.id;
      delete from public.two_step_tries where user_id = uid;
      perform public._two_step_log('Signed in with numbers from another owner', h.by_user);
      return public._two_step_pass('help', p_remember, p_label);
    end if;
    wrong_help := true;
  end if;
  select count(*) filter (where at > now() - interval '15 minutes'), count(*) into n15, n24
    from public.two_step_tries where user_id = uid and at > now() - interval '24 hours';
  if n15 < 5 and n24 < 20 then
    for d in select * from public.past_lock_devices where user_id = uid and confirmed_at is not null for update loop
      select decode(v.decrypted_secret, 'hex') into s from vault.decrypted_secrets v where v.id = d.secret_id;
      if s is null then continue; end if;
      for k in -1..1 loop
        if st + k > d.last_step and public._past_totp(s, st + k) = code then
          update public.past_lock_devices set last_step = st + k where id = d.id;
          delete from public.two_step_tries where user_id = uid;
          return public._two_step_pass('code', p_remember, p_label);
        end if;
      end loop;
    end loop;
  end if;
  if wrong_help then update public.two_step_help set tries = tries + 1 where id = h.id; end if;
  if n15 >= 5 then return json_build_object('ok', false, 'wait', true, 'msg', 'Too many wrong codes. Wait 15 minutes, then try again. If that wasn''t you, change your password.'); end if;
  if n24 >= 20 then return json_build_object('ok', false, 'wait', true, 'msg', 'Too many wrong codes today. Ask another owner to help you sign in. If that wasn''t you, change your password.'); end if;
  insert into public.two_step_tries (user_id) values (uid);
  delete from public.two_step_tries where at < now() - interval '2 days';
  if n15 = 4 then perform public._two_step_log('5 wrong sign-in codes in a row'); end if;
  return json_build_object('ok', false, 'msg', case when n15 = 4 then 'Wrong code. That was 5, so wait 15 minutes before the next try.'
    else 'That code didn''t work. Each one lasts 30 seconds and works once, so use the newest one.' end);
end $$;

-- ── phones that make the codes ──────────────────────────────────────────────────────────────────────────────────────
-- The first phone: freely while the code isn't switched on for this login. After that only with a fresh code (from a phone
-- already set up, or read out by another owner), so a stolen password can't set up a phone of its own.
create or replace function public.two_step_add_device(p_label text) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); n int; sec bytea; sid uuid; did uuid := gen_random_uuid(); b32 text; nm text;
begin
  if uid is null or not public._two_step_admin(uid) then return json_build_object('ok', false, 'msg', 'Only admin logins have a sign-in code.'); end if;
  perform pg_advisory_xact_lock(hashtextextended('past_lock:' || uid::text, 0));
  select count(*) into n from public.past_lock_devices where user_id = uid and confirmed_at is not null;
  if (n > 0 or public._two_step_required(uid) or public.past_lock_on()) and not public._two_step_fresh() and not public.past_unlocked() then
    return json_build_object('ok', false, 'need_code', true, 'msg', 'Type a code first.'); end if;
  if n >= 4 then return json_build_object('ok', false, 'msg', 'You already have 4 phones set up. Remove one first.'); end if;
  delete from vault.secrets where id in (select d.secret_id from public.past_lock_devices d where d.user_id = uid and d.confirmed_at is null);
  delete from public.past_lock_devices where user_id = uid and confirmed_at is null; -- set-ups never finished
  sec := extensions.gen_random_bytes(20);
  sid := vault.create_secret(encode(sec, 'hex'), 'past_lock_' || did::text, 'BtB app code');
  insert into public.past_lock_devices (id, user_id, label, secret_id, entry)
    values (did, uid, left(coalesce(nullif(btrim(p_label), ''), 'Phone'), 40), sid, 'BtB app');
  b32 := public._past_b32(sec);
  nm := coalesce(nullif(regexp_replace(public._two_step_name(uid), '[^A-Za-z0-9]', '', 'g'), ''), 'Admin');
  return json_build_object('ok', true, 'id', did, 'key', b32,
    'uri', 'otpauth://totp/BtB%20app:' || nm || '?secret=' || b32 || '&issuer=BtB%20app',
    -- opens the iPhone's own Passwords app, which offers the saved BtB login to keep the code with
    'apple', 'apple-otpauth://totp/BtB%20app:' || nm || '?secret=' || b32 || '&issuer=btbescaperooms.co.nz&digits=6&period=30');
end $$;

create or replace function public.two_step_confirm_device(p_id uuid, p_code text, p_remember boolean default false, p_label text default null) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); n int; r json;
begin
  if uid is null or not public._two_step_admin(uid) then return json_build_object('ok', false, 'msg', 'Only admin logins have a sign-in code.'); end if;
  select count(*) into n from public.past_lock_devices where user_id = uid and confirmed_at is not null;
  if (n > 0 or public._two_step_required(uid) or public.past_lock_on())
     and not exists (select 1 from public.two_step_sessions t where t.session_id = public.past_session_id() and t.user_id = uid
                      and t.until > now() and t.code_at > now() - interval '1 hour') and not public.past_unlocked() then
    return json_build_object('ok', false, 'msg', 'Please start the set-up again.'); end if;
  if not exists (select 1 from public.past_lock_devices where id = p_id and user_id = uid and confirmed_at is null and created_at > now() - interval '1 hour') then
    return json_build_object('ok', false, 'msg', 'This set-up has run out. Close it and start again.'); end if;
  r := public._past_check_code(p_code, p_id);
  if not (r->>'ok')::boolean then return r; end if;
  perform public._two_step_log('Set up codes on a phone');
  return public._two_step_pass('code', p_remember, p_label);
end $$;

create or replace function public.two_step_remove_device(p_id uuid) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); n int; sid uuid;
begin
  if not public._two_step_fresh() then return json_build_object('ok', false, 'need_code', true, 'msg', 'Type a code first.'); end if;
  perform pg_advisory_xact_lock(hashtextextended('past_lock:' || uid::text, 0));
  select count(*) into n from public.past_lock_devices where user_id = uid and confirmed_at is not null;
  if n <= 1 then return json_build_object('ok', false, 'msg', 'This is your only phone with codes. Add another one before removing it.'); end if;
  delete from public.past_lock_devices where id = p_id and user_id = uid returning secret_id into sid;
  if sid is null then return json_build_object('ok', false, 'msg', 'That phone was not found.'); end if;
  delete from vault.secrets where id = sid;
  perform public._two_step_log('Removed a phone that made codes');
  return json_build_object('ok', true);
end $$;

-- ── remembered phones and computers ─────────────────────────────────────────────────────────────────────────────────
-- forget one (p_id), or all but this one (p_id null). An owner who has just typed a code can do it for the other admins (p_for).
create or replace function public.two_step_forget(p_id uuid default null, p_for uuid default null) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); who uuid := coalesce(p_for, auth.uid()); mine uuid; n int;
begin
  if uid is null or not public._two_step_admin(uid) then return json_build_object('ok', false, 'msg', 'Only admin logins have a sign-in code.'); end if;
  if who <> uid then
    if not exists (select 1 from public.staff s where s.user_role_id = uid and s.is_owner) then return json_build_object('ok', false, 'msg', 'Only Keren and Joolz can do that.'); end if;
    if not public._two_step_fresh() then return json_build_object('ok', false, 'need_code', true, 'msg', 'Type a code first.'); end if;
    delete from public.two_step_sessions where user_id = who;      -- and any sign-in that wasn't remembered
  else
    select t.known_id into mine from public.two_step_sessions t where t.session_id = public.past_session_id() and t.user_id = uid;
    if p_id is null then delete from public.two_step_sessions where user_id = uid and session_id <> public.past_session_id(); end if;
  end if;
  delete from public.two_step_known where user_id = who and case when p_id is not null then id = p_id else id is distinct from mine end;
  get diagnostics n = row_count;
  perform public._two_step_log(case when p_id is null then 'Forgot all remembered devices' else 'Forgot a remembered device' end, case when who <> uid then who end);
  return json_build_object('ok', true, 'forgotten', n);
end $$;

-- the Android widgets (they can't show a code box): let one in, or stop it
create or replace function public.two_step_widgets(p_session uuid, p_allow boolean) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); d int;
begin
  if not public._two_step_fresh() then return json_build_object('ok', false, 'need_code', true, 'msg', 'Type a code first.'); end if;
  if not exists (select 1 from auth.sessions a where a.id = p_session and a.user_id = uid and a.user_agent ilike 'Dalvik/%') then
    return json_build_object('ok', false, 'msg', 'Those widgets were not found.'); end if;
  if coalesce(p_allow, false) then
    select days into d from public.two_step_settings where id;
    insert into public.two_step_sessions (session_id, user_id, until, how) values (p_session, uid, public._two_step_until(d), 'widgets')
      on conflict (session_id) do update set user_id = excluded.user_id, until = excluded.until, how = excluded.how, known_id = null;
  else delete from public.two_step_sessions where session_id = p_session and user_id = uid; end if;
  perform public._two_step_log(case when p_allow then 'Let the phone widgets in' else 'Stopped the phone widgets' end);
  return json_build_object('ok', true);
end $$;

-- ── one owner helps someone in: 6 numbers to read out, once, within 15 minutes ──────────────────────────────────────
create or replace function public.two_step_help_code(p_for uuid) returns json
language plpgsql security definer set search_path to '' as $$
declare uid uuid := auth.uid(); b bytea; code text;
begin
  if uid is null or not exists (select 1 from public.staff s where s.user_role_id = uid and s.is_owner) then
    return json_build_object('ok', false, 'msg', 'Only Keren and Joolz can help someone sign in.'); end if;
  if p_for is null or p_for = uid or not public._two_step_admin(p_for) then return json_build_object('ok', false, 'msg', 'Pick someone else.'); end if;
  if not public._two_step_fresh() then return json_build_object('ok', false, 'need_code', true, 'msg', 'Type a code first.'); end if;
  b := extensions.gen_random_bytes(4);
  code := lpad(((get_byte(b,0)::bigint * 16777216 + get_byte(b,1) * 65536 + get_byte(b,2) * 256 + get_byte(b,3)) % 1000000)::text, 6, '0');
  delete from public.two_step_help where for_user = p_for or until < now() - interval '7 days';
  insert into public.two_step_help (for_user, by_user, code_hash, until)
    values (p_for, uid, extensions.crypt(code, extensions.gen_salt('bf', 8)), now() + interval '15 minutes');
  perform public._two_step_log('Made sign-in numbers for someone', p_for);
  return json_build_object('ok', true, 'code', code, 'name', public._two_step_name(p_for), 'minutes', 15);
end $$;

-- ── on and off: run by Claude on Keren's word (or in Supabase), never by a login ────────────────────────────────────
create or replace function public.two_step_switch(p_on boolean, p_name text default null) returns json
language plpgsql security definer set search_path to '' as $$
declare who uuid; n int; missing text;
begin
  if p_on and not exists (select 1 from pg_catalog.pg_roles r, unnest(r.rolconfig) c where r.rolname = 'authenticator' and c = 'pgrst.db_pre_request=public.two_step_guard') then
    raise exception 'Not switched on: the guard isn''t in place (alter role authenticator ... see sql/2027-01-02_sign_in_code.sql)'; end if;
  if p_name is not null then
    select count(*), (array_agg(s.user_role_id))[1] into n, who from public.staff s
      where lower(btrim(s.name)) = lower(btrim(p_name)) and s.user_role_id is not null and public._two_step_admin(s.user_role_id);
    if n <> 1 then raise exception '% admin logins are called %', n, p_name; end if;
    if p_on and not exists (select 1 from public.past_lock_devices d where d.user_id = who and d.confirmed_at is not null) then
      raise exception 'Not switched on: % has no phone set up for codes yet', p_name; end if;
    insert into public.two_step_people (user_id, required) values (who, p_on)
      on conflict (user_id) do update set required = excluded.required, changed_at = now();
  else
    if p_on then
      select string_agg(s.name, ', ') into missing from public.staff s where s.is_owner and coalesce(s.active, true)
        and not exists (select 1 from public.past_lock_devices d where d.user_id = s.user_role_id and d.confirmed_at is not null);
      if missing is not null then raise exception 'Not switched on: no phone set up for codes yet for %', missing; end if;
    else update public.two_step_people set required = false, changed_at = now(); end if;
    update public.two_step_settings set everyone = p_on, changed_at = now() where id;
  end if;
  return (select json_agg(json_build_object('name', public._two_step_name(r.id), 'asked_for_a_code', public._two_step_required(r.id)))
            from public.user_roles r where public._two_step_admin(r.id));
end $$;

-- ── my_login(): as before, plus for admins whether the code is needed. Staff logins get exactly what they got before. ─
create or replace function public.my_login()
returns json language sql stable security definer set search_path to '' as $$
  select case
           when not public.two_step_ok() then json_build_object('need_code', true)
           when public._two_step_admin(r.id) then (to_jsonb(r) || jsonb_build_object('sign_in_code', public._two_step_required(r.id)))::json
           else to_json(r) end
    from public.user_roles r
   where r.id = auth.uid()
     and exists (select 1 from auth.sessions s where s.id = nullif(auth.jwt()->>'session_id', '')::uuid and s.user_id = auth.uid())
     and exists (select 1 from auth.users u where u.id = auth.uid() and (u.banned_until is null or u.banned_until < now()))
$$;

-- ── changing an admin's password or email ───────────────────────────────────────────────────────────────────────────
-- The sign-in service changes these itself, without going past the guard. So while an admin login needs a code, the change is
-- refused unless a sign-in that has given its code asked for it in the last minute. The staff-accounts function does that for
-- the Choose a new password screen. The SQL editor can always change them, which is the way back for a forgotten password.
create or replace function public.two_step_my_password() returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  if auth.uid() is null or not public.two_step_ok() then return false; end if;
  if public._two_step_admin(auth.uid()) then
    insert into public.two_step_password (user_id, until) values (auth.uid(), now() + interval '1 minute')
      on conflict (user_id) do update set until = excluded.until;
  end if;
  return true;
end $$;
create or replace function public._two_step_password_check() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if session_user = 'postgres' or not public._two_step_required(new.id) then return new; end if;
  delete from public.two_step_password where user_id = new.id and until > now();
  if not found then raise exception 'This login needs its 6-number sign-in code first.'; end if;
  return new;
end $$;
drop trigger if exists two_step_password_check on auth.users;
create trigger two_step_password_check before update of encrypted_password, email on auth.users for each row
  when (new.encrypted_password is distinct from old.encrypted_password or new.email is distinct from old.email)
  execute function public._two_step_password_check();

-- ── past customers: new set-ups made from that screen get the same name in the phone app ────────────────────────────
do $$ declare d text; begin
  d := pg_get_functiondef('public.past_lock_add_device(text)'::regprocedure);
  d := replace(d, 'BtB%20past%20customers', 'BtB%20app');
  d := replace(d, 'insert into public.past_lock_devices (id, user_id, label, secret_id) values (did, uid, lb, sid);',
                  'insert into public.past_lock_devices (id, user_id, label, secret_id, entry) values (did, uid, lb, sid, ''BtB app'');');
  if position('BtB%20past' in d) > 0 or position('''BtB app'')' in d) = 0 then raise exception 'past_lock_add_device is not what this file expects'; end if;
  execute d;
  d := pg_get_functiondef('public.past_lock_status()'::regprocedure);
  if position('d.entry' in d) = 0 then
    d := replace(d, '''label'', d.label, ''added''', '''label'', d.label, ''entry'', d.entry, ''added''');
    if position('d.entry' in d) = 0 then raise exception 'past_lock_status is not what this file expects'; end if;
    execute d;
  end if;
end $$;

-- ── files and live updates: the guard above doesn't see these, so they get the same check as a rule ─────────────────
drop policy if exists sign_in_code on storage.objects;
create policy sign_in_code on storage.objects as restrictive for all to authenticated
  using ((select public.two_step_ok())) with check ((select public.two_step_ok()));
do $$ declare t text; begin
  foreach t in array array['game_bookings','help_alerts','settings'] loop     -- the tables that send live updates
    execute 'drop policy if exists sign_in_code on public.' || t;
    execute 'create policy sign_in_code on public.' || t || ' as restrictive for select to authenticated using ((select public.two_step_ok()))';
  end loop;
end $$;

-- ── who may run what ────────────────────────────────────────────────────────────────────────────────────────────────
do $$ declare f text; begin
  foreach f in array array['two_step_ok()','two_step_status()','two_step_known_device(text)','two_step_enter(text,boolean,text)',
    'two_step_add_device(text)','two_step_confirm_device(uuid,text,boolean,text)','two_step_remove_device(uuid)',
    'two_step_forget(uuid,uuid)','two_step_widgets(uuid,boolean)','two_step_help_code(uuid)','two_step_my_password()','my_login()'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated, service_role';
  end loop;
  foreach f in array array['_two_step_admin(uuid)','_two_step_required(uuid)','_two_step_fresh()','_two_step_name(uuid)','_two_step_log(text,uuid)','_two_step_until(int)',
    '_two_step_pass(text,boolean,text)','_two_step_password_check()','two_step_switch(boolean,text)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
  -- the guard runs as whoever is asking, so everybody must be allowed to run it (it gives nothing back)
  execute 'grant execute on function public.two_step_guard() to public, anon, authenticated, service_role';
end $$;

-- ── put the guard in place. It lets everybody through until two_step_switch turns it on for someone. ────────────────
alter role authenticator set pgrst.db_pre_request = 'public.two_step_guard';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
