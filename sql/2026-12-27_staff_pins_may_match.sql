-- 2026-12-27_staff_pins_may_match.sql  —  ONLY if Keren decides two people may have the same PIN.
-- NOT APPLIED. Undo: sql/2026-12-27_staff_pins_may_match_undo.sql
-- Today, picking a PIN someone else already has says "That PIN is taken", which tells the person that some other
-- staff member uses that PIN. With this file the check is skipped, so nobody learns anything about other PINs.
-- It's still safe for two people to share a PIN: every PIN check asks for the person's name first and only checks
-- that one person's PIN.
-- Also clears the lock count when a new PIN is set (the columns are added here too if the lockout file wasn't run).
alter table public.staff_pins add column if not exists lockouts int not null default 0;
alter table public.staff_pins add column if not exists last_lockout_at timestamptz;

create or replace function public._save_staff_pin(p_staff_id uuid, p_pin text, p_by text)
 returns text
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
begin
  if p_pin !~ '^[0-9]{4}$' then return 'The PIN must be 4 numbers.'; end if;
  insert into public.staff_pins(staff_id, pin_hash, set_at, set_by, failed_count, locked_until, lockouts, last_lockout_at)
  values (p_staff_id, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), now(), p_by, 0, null, 0, null)
  on conflict (staff_id) do update set pin_hash = excluded.pin_hash, set_at = now(), set_by = excluded.set_by, failed_count = 0, locked_until = null, lockouts = 0, last_lockout_at = null;
  return 'ok';
end $function$;
