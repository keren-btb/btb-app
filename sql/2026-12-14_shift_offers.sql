-- 2026-12-14: Offer a shift to one staff member (Staff Portal v2.6.0, shift-offer edge function v1.0.0)
-- A shift can now be "offered" to one person before it is theirs. They answer YES, NO or QUERY
-- (from the email link, the phone notification or the Staff Portal). YES makes it their shift.
-- While offered, the shift has no staff_id (so it is not their shift yet and nobody else can claim it);
-- offered_to says who it is waiting on. Each ask is a row in shift_offers (with its private email-link token).

alter table public.assigned_shifts drop constraint if exists assigned_shifts_status_check;
alter table public.assigned_shifts add constraint assigned_shifts_status_check
  check (status = any (array['open'::text, 'claimed'::text, 'assigned'::text, 'unclaim_requested'::text, 'offered'::text]));

alter table public.assigned_shifts add column if not exists offered_to uuid references public.staff(id) on delete set null;

create table if not exists public.shift_offers (
  id uuid primary key default gen_random_uuid(),
  shift_id uuid not null references public.assigned_shifts(id) on delete cascade,
  staff_id uuid not null references public.staff(id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  status text not null default 'waiting' check (status in ('waiting', 'yes', 'no', 'query', 'withdrawn')),
  message text,          -- note from the owner/manager when asking (or answering their question)
  query_text text,       -- their question (QUERY) or reason (NO)
  created_by text,
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  email_result text      -- 'sent', 'not sent: …' or 'test (not sent)'
);
create index if not exists shift_offers_shift_idx on public.shift_offers (shift_id);
create index if not exists shift_offers_staff_idx on public.shift_offers (staff_id);

alter table public.shift_offers enable row level security;

-- Managers/admins see every offer; staff see only their own. Nobody writes from the pages:
-- all changes go through the shift-offer edge function (service role).
drop policy if exists shift_offers_read on public.shift_offers;
create policy shift_offers_read on public.shift_offers for select to authenticated
  using (public.is_admin_or_manager() or staff_id in (select s.id from public.staff s where s.user_role_id = (select auth.uid())));

-- Explicit grants (new tables get no automatic Data API grants). No anon access: the email link
-- goes through the edge function, which checks the token.
revoke all on public.shift_offers from anon;
grant select on public.shift_offers to authenticated;
grant select, insert, update, delete on public.shift_offers to service_role;
