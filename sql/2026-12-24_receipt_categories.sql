-- 2026-12-24_receipt_categories.sql
-- Receipt categories. Keren asked (24 Dec 2026, task "update the receipt page to option D ... Add ability to add
-- category") and said yes to this database change by picking "Big and simple".
-- * receipts.category: the category picked on the receipt page (plain text, so old receipts with none stay as they are).
-- * receipt_categories: the list the page offers. Anyone who can use Receipts (owners, admins, managers) can add one.
--   No delete policy: nothing is removed from the list through the app. 'active' is there for hiding one later.
-- Nothing else changes: the GST columns on receipts stay and keep their data.

alter table public.receipts add column if not exists category text;

create table if not exists public.receipt_categories (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  active           boolean not null default true,
  sort_order       integer not null default 0,
  created_by_name  text,
  created_at       timestamptz not null default now()
);
create unique index if not exists receipt_categories_name_key on public.receipt_categories (lower(name));

alter table public.receipt_categories enable row level security;
drop policy if exists receipt_categories_select on public.receipt_categories;
drop policy if exists receipt_categories_insert on public.receipt_categories;
drop policy if exists receipt_categories_update on public.receipt_categories;
create policy receipt_categories_select on public.receipt_categories for select to authenticated
  using (is_admin_or_manager() or is_owner());
create policy receipt_categories_insert on public.receipt_categories for insert to authenticated
  with check (is_admin_or_manager() or is_owner());
create policy receipt_categories_update on public.receipt_categories for update to authenticated
  using (is_admin_or_manager() or is_owner()) with check (is_admin_or_manager() or is_owner());
revoke all on public.receipt_categories from anon;
grant select, insert, update on public.receipt_categories to authenticated;

-- Activity log, like every other app table
drop trigger if exists zz_activity_log on public.receipt_categories;
create trigger zz_activity_log after insert or update or delete on public.receipt_categories
  for each row execute function public.log_activity();

-- 24 Dec 2026 (later the same morning): Keren said the category is per item (the For resale / Props / Expense / Other
-- choice). Added categories are now saved on each item. receipts.category is left in place, unused by the page.
alter table public.receipt_lines add column if not exists category text;
