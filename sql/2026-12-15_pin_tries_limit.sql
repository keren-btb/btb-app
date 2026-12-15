-- App test fix B5 (finding #41). APPLIED 16 Dec 2026 as migration pin_tries_limit, on Keren's yes.
-- Before: because every PIN must be different (Keren's choice, 14 Dec), Staff Portal > My profile answers
-- "That PIN is taken" with no limit on tries. A staff member could try all 10,000 PINs to list everyone's PINs,
-- then match each one to a person with the money-off PIN check.
-- After: a staff member gets 5 "taken" answers an hour when setting their own PIN. After that it says to wait
-- an hour or ask an owner. Every PIN still has to be different. Owners setting a PIN for someone aren't limited.

create table if not exists public.staff_pin_set_tries (
  staff_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists staff_pin_set_tries_staff_at on public.staff_pin_set_tries (staff_id, at);
alter table public.staff_pin_set_tries enable row level security;
-- no policies: only the PIN functions below (security definer) read or write it
revoke all on public.staff_pin_set_tries from anon, authenticated;

create or replace function public.set_my_pin(p_pin text)
 returns text
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare sid uuid := public.my_staff_id(); nm text; res text; tries int;
begin
  if sid is null then return 'Your login is not linked to a staff member.'; end if;
  select count(*) into tries from public.staff_pin_set_tries t
    where t.staff_id = sid and t.at > now() - interval '1 hour';
  if tries >= 5 then
    return 'Too many PINs tried in the last hour. Please wait an hour, or ask an owner to set your PIN.';
  end if;
  select name into nm from public.staff where id = sid;
  res := public._save_staff_pin(sid, p_pin, nm);
  if res like 'That PIN is taken%' then
    insert into public.staff_pin_set_tries (staff_id) values (sid);
    delete from public.staff_pin_set_tries t where t.at < now() - interval '1 day';
  end if;
  return res;
end $function$;
