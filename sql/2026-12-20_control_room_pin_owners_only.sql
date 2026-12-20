-- App test fix B11 (finding #49, Control Room PIN). APPLIED 20 Dec 2026 as migration control_room_pin_owners_only, on Keren's yes.
-- Keren's answer (20 Dec 2026): the Control Room PIN (opens All Timers) is for owners only.
-- Before: Control Room loaded the PIN into the page and compared it there, so any staff login could read it.
-- After: staff logins can't read the btb_control_room_pin setting (owners and managers still can see and change
--   it). Control Room v31 asks the database instead: check_control_room_pin answers 'ok' or 'wrong'. After 5 wrong
--   tries in 15 minutes it answers 'Too many tries. Please wait 15 minutes.' for that login.
-- The front desk privacy code is unchanged (staff need it).

create table if not exists public.control_room_pin_tries (
  user_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists control_room_pin_tries_user_at on public.control_room_pin_tries (user_id, at);
alter table public.control_room_pin_tries enable row level security;
revoke all on public.control_room_pin_tries from anon, authenticated;

create or replace function public.check_control_room_pin(p_pin text)
 returns text
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare real_pin text; tries int; uid uuid := auth.uid();
begin
  if uid is null or not public.is_staff() then return 'Please log in again.'; end if;
  select count(*) into tries from public.control_room_pin_tries t where t.user_id = uid and t.at > now() - interval '15 minutes';
  if tries >= 5 then return 'Too many tries. Please wait 15 minutes.'; end if;
  select case when jsonb_typeof(value::jsonb) = 'string' then value::jsonb #>> '{}' else value end
    into real_pin from public.settings where key = 'btb_control_room_pin';
  if real_pin is not null and coalesce(p_pin, '') = real_pin then return 'ok'; end if;
  insert into public.control_room_pin_tries (user_id) values (uid);
  delete from public.control_room_pin_tries t where t.at < now() - interval '1 day';
  return 'wrong';
end $function$;
revoke all on function public.check_control_room_pin(text) from public, anon;
grant execute on function public.check_control_room_pin(text) to authenticated;

drop policy if exists settings_staff_read on public.settings;
create policy settings_staff_read on public.settings for select to authenticated
  using ((select public.is_staff()) and (key <> 'btb_control_room_pin' or (select public.is_admin_or_manager())));
