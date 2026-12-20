-- 2026-12-18: your own voucher backgrounds (POS > Vouchers > Attach design & send). The app writes the
-- recipient, game or value, message, from and code on top. image is a small picture saved as text.
create table if not exists public.voucher_backgrounds (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image text not null,
  dark boolean not null default false,   -- true = dark words (for a light picture)
  created_by text,
  created_at timestamptz not null default now()
);
alter table public.voucher_backgrounds enable row level security;
drop policy if exists voucher_backgrounds_read on public.voucher_backgrounds;
create policy voucher_backgrounds_read on public.voucher_backgrounds for select to authenticated using (true);
drop policy if exists voucher_backgrounds_write on public.voucher_backgrounds;
create policy voucher_backgrounds_write on public.voucher_backgrounds for all to authenticated using (public.is_admin_or_manager()) with check (public.is_admin_or_manager());
revoke all on public.voucher_backgrounds from anon;
grant select, insert, update, delete on public.voucher_backgrounds to authenticated, service_role;
