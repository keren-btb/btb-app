-- Undo for 2026-12-27_staff_pin_lockout.sql: puts check_staff_pin back exactly as it was on 26 Dec 2026
-- (5 wrong tries = 5-minute lock, no hour lock, no owner to-do), and _save_staff_pin as it was.
-- If staff_pins_may_match.sql was also run, run this first, then that file again. The two new columns (lockouts, last_lockout_at)
-- are left in place: they do nothing on their own, and nothing is deleted.
create or replace function public.check_staff_pin(p_staff_id uuid, p_pin text)
 returns json
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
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
end $function$;

create or replace function public._save_staff_pin(p_staff_id uuid, p_pin text, p_by text)
 returns text
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
begin
  if p_pin !~ '^[0-9]{4}$' then return 'The PIN must be 4 numbers.'; end if;
  if exists (select 1 from public.staff_pins sp where sp.staff_id <> p_staff_id and sp.pin_hash = extensions.crypt(p_pin, sp.pin_hash)) then
    return 'That PIN is taken. Please pick another.';
  end if;
  insert into public.staff_pins(staff_id, pin_hash, set_at, set_by, failed_count, locked_until)
  values (p_staff_id, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), now(), p_by, 0, null)
  on conflict (staff_id) do update set pin_hash = excluded.pin_hash, set_at = now(), set_by = excluded.set_by, failed_count = 0, locked_until = null;
  return 'ok';
end $function$;
