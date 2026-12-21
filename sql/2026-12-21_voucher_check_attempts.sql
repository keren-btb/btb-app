-- 2026-12-21_voucher_check_attempts.sql (applied 21 Dec 2026)
-- Keren's Option A (app review, security item 6): each visitor gets 10 wrong voucher codes an hour on the booking page.
-- btb-public v8+ writes one row per wrong code; visitor = scrambled (hashed) internet address, never the address itself.
-- Rows older than a day are tidied by btb-public.
create table if not exists public.voucher_check_attempts (
  id bigserial primary key,
  visitor text not null,
  created_at timestamptz not null default now()
);
create index if not exists voucher_check_attempts_visitor_time on public.voucher_check_attempts (visitor, created_at);
alter table public.voucher_check_attempts enable row level security;
revoke all on public.voucher_check_attempts from anon, authenticated;
-- no policies: only the server (btb-public) reads or writes it
