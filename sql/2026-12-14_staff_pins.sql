-- Staff PINs (Keren picked: pick your name from a list, then type your PIN; every PIN is different). 14 Dec 2026
-- PINs are kept scrambled (bcrypt). Nobody can read them: the table has no policies, only these functions use it.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.staff_pins (
  staff_id uuid primary key references public.staff(id) on delete cascade,
  pin_hash text not null,
  set_at timestamptz not null default now(),
  set_by text,
  failed_count int not null default 0,
  locked_until timestamptz
);
alter table public.staff_pins enable row level security;
revoke all on public.staff_pins from anon, authenticated;

-- shared: check a PIN is 4 digits and no one else has it, then save it scrambled
create or replace function public._save_staff_pin(p_staff_id uuid, p_pin text, p_by text)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_pin !~ '^[0-9]{4}$' then return 'The PIN must be 4 numbers.'; end if;
  if exists (select 1 from public.staff_pins sp where sp.staff_id <> p_staff_id and sp.pin_hash = extensions.crypt(p_pin, sp.pin_hash)) then
    return 'That PIN is taken. Please pick another.';
  end if;
  insert into public.staff_pins(staff_id, pin_hash, set_at, set_by, failed_count, locked_until)
  values (p_staff_id, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), now(), p_by, 0, null)
  on conflict (staff_id) do update set pin_hash = excluded.pin_hash, set_at = now(), set_by = excluded.set_by, failed_count = 0, locked_until = null;
  return 'ok';
end $$;
revoke all on function public._save_staff_pin(uuid, text, text) from public, anon, authenticated;

-- a staff member sets or changes their own PIN (Staff Portal › My profile)
create or replace function public.set_my_pin(p_pin text)
returns text language plpgsql security definer set search_path = public as $$
declare sid uuid := public.my_staff_id(); nm text;
begin
  if sid is null then return 'Your login is not linked to a staff member.'; end if;
  select name into nm from public.staff where id = sid;
  return public._save_staff_pin(sid, p_pin, nm);
end $$;

-- an owner (or admin) sets a new PIN for someone (Staff Portal › Staff)
create or replace function public.set_staff_pin(p_staff_id uuid, p_pin text)
returns text language plpgsql security definer set search_path = public as $$
declare nm text;
begin
  if not (public.is_owner() or public.current_user_role() = 'admin') then return 'Only an owner can set someone else''s PIN.'; end if;
  if not exists (select 1 from public.staff where id = p_staff_id) then return 'Staff member not found.'; end if;
  select name into nm from public.staff where id = public.my_staff_id();
  return public._save_staff_pin(p_staff_id, p_pin, coalesce(nm, 'owner'));
end $$;

-- the name list for 'Who is doing this?': active staff and whether they have a PIN (no PINs are returned)
create or replace function public.staff_pin_list()
returns table(id uuid, name text, has_pin boolean, set_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.id, s.name, sp.staff_id is not null, sp.set_at
  from public.staff s left join public.staff_pins sp on sp.staff_id = s.id
  where public.current_user_role() is not null and coalesce(s.active, true)
  order by s.name;
$$;

-- check a PIN: says back only whether it is right (and the name). 5 wrong tries locks that person's PIN for 5 minutes.
create or replace function public.check_staff_pin(p_staff_id uuid, p_pin text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare r public.staff_pins%rowtype; nm text;
begin
  if public.current_user_role() is null then return json_build_object('ok', false, 'msg', 'Please log in.'); end if;
  select name into nm from public.staff where id = p_staff_id;
  select * into r from public.staff_pins where staff_id = p_staff_id for update;
  if r.staff_id is null then return json_build_object('ok', false, 'msg', coalesce(nm,'This person') || ' has no PIN yet. They can set one in Staff Portal › My profile.'); end if;
  if r.locked_until is not null and r.locked_until > now() then
    return json_build_object('ok', false, 'locked', true, 'msg', 'Too many wrong tries. Try again after ' || to_char(r.locked_until at time zone 'Pacific/Auckland', 'FMHH12:MI am') || '.');
  end if;
  if coalesce(p_pin,'') ~ '^[0-9]{4}$' and r.pin_hash = extensions.crypt(p_pin, r.pin_hash) then
    update public.staff_pins set failed_count = 0, locked_until = null where staff_id = p_staff_id;
    return json_build_object('ok', true, 'name', nm);
  end if;
  update public.staff_pins set failed_count = r.failed_count + 1,
    locked_until = case when r.failed_count + 1 >= 5 then now() + interval '5 minutes' else null end
  where staff_id = p_staff_id;
  if r.failed_count + 1 >= 5 then
    update public.staff_pins set failed_count = 0 where staff_id = p_staff_id;
    return json_build_object('ok', false, 'locked', true, 'msg', 'Wrong PIN 5 times. This PIN is locked for 5 minutes.');
  end if;
  return json_build_object('ok', false, 'msg', 'Wrong PIN. ' || (5 - (r.failed_count + 1)) || ' tries left.');
end $$;

revoke all on function public.set_my_pin(text), public.set_staff_pin(uuid, text), public.staff_pin_list(), public.check_staff_pin(uuid, text) from public, anon;
grant execute on function public.set_my_pin(text), public.set_staff_pin(uuid, text), public.staff_pin_list(), public.check_staff_pin(uuid, text) to authenticated;
