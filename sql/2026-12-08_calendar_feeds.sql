-- Phone calendar links (Staff Portal v2.5.0 + booking-calendar-feed edge function v1.0.0)
-- Keren runs this in Supabase > SQL Editor.
-- One secret code per staff member. The code goes in their private calendar link.
-- Each person can read (and renew) only their own code; owners can read and renew anyone's.

create table if not exists public.staff_calendar_feeds (
  staff_id   uuid primary key references public.staff(id) on delete cascade,
  token      uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.staff_calendar_feeds enable row level security;

create policy staff_calendar_feeds_read on public.staff_calendar_feeds for select to authenticated
  using (staff_id = public.my_staff_id() or public.is_owner());
create policy staff_calendar_feeds_insert on public.staff_calendar_feeds for insert to authenticated
  with check (staff_id = public.my_staff_id() or public.is_owner());
create policy staff_calendar_feeds_update on public.staff_calendar_feeds for update to authenticated
  using (staff_id = public.my_staff_id() or public.is_owner())
  with check (staff_id = public.my_staff_id() or public.is_owner());
-- no delete policy and no anon access

grant select, insert, update on public.staff_calendar_feeds to authenticated;
grant select, insert, update, delete on public.staff_calendar_feeds to service_role;

-- give every current staff member a code now
insert into public.staff_calendar_feeds (staff_id)
select id from public.staff
on conflict (staff_id) do nothing;
