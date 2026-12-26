-- 2026-12-27_staff_pin_lockout.sql  —  security plan Option 1 (staff PINs), from the app review.
-- NOT APPLIED. Waits for Keren's pick. Undo: sql/2026-12-27_staff_pin_lockout_undo.sql
--
-- Before: 5 wrong PINs locked a PIN for 5 minutes, then the count started again, so someone at the front desk
-- could keep guessing 5 PINs every 5 minutes, all day, and nobody was told.
-- After:
--   * 5 wrong tries still lock the PIN for 5 minutes (same as now, so a slip of the finger costs little).
--   * The 3rd lock within 24 hours locks it for 1 HOUR, and every lock after that in the same 24 hours too.
--   * At an hour lock, the owners get a Task Hub to-do (owners only, one a day per person) saying whose PIN,
--     on which login, and that setting a new PIN for them unlocks it straight away.
--   * A right PIN clears the count. A new PIN (set by the person, or by an owner) clears it too, including the
--     count of locks today (_save_staff_pin below; it still says "That PIN is taken" as before).
-- Every PIN check goes through check_staff_pin (front desk cash-up, POS money off, Mark paid, Task Hub cash-up,
-- receipt and voucher emails), so they all get this. The pages show the message the database sends, so no page
-- changes are needed.
--
-- "That PIN is taken": unchanged here (Keren's rule: every PIN is different). If Keren decides PINs may match,
-- also run sql/2026-12-27_staff_pins_may_match.sql (one small change, with its own undo).

alter table public.staff_pins add column if not exists lockouts int not null default 0;
alter table public.staff_pins add column if not exists last_lockout_at timestamptz;

create or replace function public.check_staff_pin(p_staff_id uuid, p_pin text)
 returns json
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
declare r public.staff_pins%rowtype; nm text; n_locks int; lock_for interval; login_name text; todo_title text;
begin
  if public.current_user_role() is null then return json_build_object('ok', false, 'msg', 'Please log in.'); end if;
  select name into nm from public.staff where id = p_staff_id;
  select * into r from public.staff_pins where staff_id = p_staff_id for update;
  if r.staff_id is null then return json_build_object('ok', false, 'msg', coalesce(nm,'This person') || ' has no PIN yet. They can set one in Staff Portal › My profile.'); end if;
  if r.locked_until is not null and r.locked_until > now() then
    return json_build_object('ok', false, 'locked', true, 'msg', 'Too many wrong tries. Try again after ' || to_char(r.locked_until at time zone 'Pacific/Auckland', 'FMHH12:MI am') || '.');
  end if;
  if coalesce(p_pin,'') ~ '^[0-9]{4}$' and r.pin_hash = extensions.crypt(p_pin, r.pin_hash) then
    update public.staff_pins set failed_count = 0, locked_until = null, lockouts = 0, last_lockout_at = null where staff_id = p_staff_id;
    return json_build_object('ok', true, 'name', nm);
  end if;
  if r.failed_count + 1 < 5 then
    update public.staff_pins set failed_count = r.failed_count + 1 where staff_id = p_staff_id;
    return json_build_object('ok', false, 'msg', 'Wrong PIN. ' || (5 - (r.failed_count + 1)) || ' tries left.');
  end if;

  -- 5th wrong try: lock. Locks within 24 hours add up; the 3rd and later lock for an hour.
  n_locks := case when r.last_lockout_at is not null and r.last_lockout_at > now() - interval '24 hours' then r.lockouts + 1 else 1 end;
  lock_for := case when n_locks >= 3 then interval '1 hour' else interval '5 minutes' end;
  update public.staff_pins set failed_count = 0, lockouts = n_locks, last_lockout_at = now(), locked_until = now() + lock_for
   where staff_id = p_staff_id;
  if n_locks < 3 then
    return json_build_object('ok', false, 'locked', true, 'msg', 'Wrong PIN 5 times. This PIN is locked for 5 minutes.');
  end if;

  -- an hour lock: tell the owners (Task Hub, owners only), once a day for each person
  select coalesce(ur.name, u.email) into login_name
    from auth.users u left join public.user_roles ur on ur.id = u.id where u.id = auth.uid();
  todo_title := 'Staff PIN locked for an hour: ' || coalesce(nm, 'a staff member');
  if not exists (select 1 from public.cl_todos t where t.title = todo_title and t.status = 'open'
                  and t.created_at > now() - interval '24 hours') then
    insert into public.cl_todos (title, notes, due_date, owners_only)
    values (todo_title,
            coalesce(nm, 'This person') || '''s staff PIN was typed wrong 15 or more times in a day, so it is locked until '
              || to_char((now() + lock_for) at time zone 'Pacific/Auckland', 'FMHH12:MI am') || ' (tried on the '
              || coalesce(login_name, 'unknown') || ' login, ' || to_char(now() at time zone 'Pacific/Auckland', 'FMDD Mon FMHH12:MI am')
              || '). If it was them, setting a new PIN for them in Staff Portal unlocks it straight away. If it was not them, someone may be guessing PINs.',
            (now() at time zone 'Pacific/Auckland')::date, true);
  end if;
  return json_build_object('ok', false, 'locked', true, 'msg', 'Wrong PIN too many times today. This PIN is locked for an hour, and Keren and Joolz have been told.');
end $function$;

-- setting a new PIN clears the lock and the count of locks today (unchanged otherwise: every PIN still different)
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
  insert into public.staff_pins(staff_id, pin_hash, set_at, set_by, failed_count, locked_until, lockouts, last_lockout_at)
  values (p_staff_id, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), now(), p_by, 0, null, 0, null)
  on conflict (staff_id) do update set pin_hash = excluded.pin_hash, set_at = now(), set_by = excluded.set_by, failed_count = 0, locked_until = null, lockouts = 0, last_lockout_at = null;
  return 'ok';
end $function$;
