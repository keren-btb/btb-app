-- Undo for 2026-12-27_staff_pins_may_match.sql: every PIN must be different again ("That PIN is taken"),
-- as before, still clearing the lock count when a new PIN is set.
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
