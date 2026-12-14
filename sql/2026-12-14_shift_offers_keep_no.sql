-- 2026-12-14 Shift offers, part 3 (Keren approved 14 Dec 2026)
-- Keep each answer (above all a "no") with its date and times, even after the shift is deleted, so the
-- Roster can show "Said no 6pm–8pm" in that person's row.
alter table public.shift_offers add column if not exists shift_date date;
alter table public.shift_offers add column if not exists start_time time;
alter table public.shift_offers add column if not exists end_time time;

-- fill the new columns for offers that already exist
update public.shift_offers o
   set shift_date = s.shift_date, start_time = s.custom_start_time, end_time = s.custom_end_time
  from public.assigned_shifts s
 where s.id = o.shift_id and o.shift_date is null;

-- deleting the shift no longer deletes the answer: the link to the shift is just cleared
alter table public.shift_offers drop constraint if exists shift_offers_shift_id_fkey;
alter table public.shift_offers alter column shift_id drop not null;
alter table public.shift_offers add constraint shift_offers_shift_id_fkey
  foreign key (shift_id) references public.assigned_shifts(id) on delete set null;

-- keep the copied date and times up to date while the offer is still linked to its shift
create or replace function public.shift_offers_copy_times()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.shift_id is not null then
    select s.shift_date, s.custom_start_time, s.custom_end_time
      into new.shift_date, new.start_time, new.end_time
      from public.assigned_shifts s where s.id = new.shift_id;
  end if;
  return new;
end $$;
drop trigger if exists trg_shift_offers_copy_times on public.shift_offers;
create trigger trg_shift_offers_copy_times before insert or update on public.shift_offers
  for each row execute function public.shift_offers_copy_times();

create index if not exists shift_offers_staff_date on public.shift_offers (staff_id, shift_date);

-- put back Jorja's "no" for Wed 16 Dec 2026, 6pm–8pm (its shift was deleted before this change;
-- date and time from the owners' alert email of 14 Dec 2026)
insert into public.shift_offers (shift_id, staff_id, status, shift_date, start_time, end_time, responded_at, created_by)
select null, 'dca09c94-c5e0-4d7b-86c4-f7fac66ced77', 'no', '2026-12-16', '18:00', '20:00', '2026-12-14 02:55:09+00', 'restored from alert email'
 where not exists (select 1 from public.shift_offers where staff_id = 'dca09c94-c5e0-4d7b-86c4-f7fac66ced77' and shift_date = '2026-12-16' and status = 'no');
