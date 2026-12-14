-- 2026-12-14: clients can hold several statuses at once.
-- New column clients.statuses (list of status ids from settings.btb_statuses).
-- The old clients.status column is KEPT, and a trigger keeps the two in step:
--   * when the list changes, status = first status in the list (or 'no_contact' when empty);
--   * when old code sets status on its own (e.g. the booking-completed trigger,
--     or the abandoned-booking check), the list becomes just that status, as before.
-- An empty list means "No contact yet".

alter table public.clients add column if not exists statuses text[] not null default '{}';

-- Backfill from the current single status (no_contact = empty list).
update public.clients
   set statuses = array[status]
 where coalesce(status,'') not in ('','no_contact')
   and statuses = '{}';

create or replace function public.clients_sync_statuses()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if tg_op = 'INSERT' then
    if coalesce(array_length(new.statuses,1),0) > 0 then
      new.status := new.statuses[1];
    elsif coalesce(new.status,'') not in ('','no_contact') then
      new.statuses := array[new.status];
    end if;
  else
    if new.statuses is distinct from old.statuses then
      new.statuses := coalesce(new.statuses,'{}');
      new.status := coalesce(new.statuses[1],'no_contact');
    elsif new.status is distinct from old.status then
      new.statuses := case when coalesce(new.status,'') in ('','no_contact') then '{}'::text[] else array[new.status] end;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_clients_sync_statuses on public.clients;
create trigger trg_clients_sync_statuses
  before insert or update on public.clients
  for each row execute function public.clients_sync_statuses();

revoke all on function public.clients_sync_statuses() from public, anon;

grant select, insert, update, delete on public.clients to authenticated;
grant all on public.clients to service_role;
