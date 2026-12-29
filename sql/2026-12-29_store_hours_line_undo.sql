-- Undo for 2026-12-29_store_hours_line.sql. Run only on Keren's word: dropping the column forgets which shifts were unticked.
drop function if exists public.public_store_hours(date, int);
alter table public.assigned_shifts drop column if exists store_open;
