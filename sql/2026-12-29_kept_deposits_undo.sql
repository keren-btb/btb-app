-- Undo for 2026-12-29_kept_deposits.sql. Run it only after the pages have gone back to the versions before it.
-- Deposits that have already moved stay on the booking they moved to. The list of kept deposits is NOT deleted: it is renamed, so nothing is lost.
begin;
drop trigger if exists zz_take_kept_deposit on public.game_bookings;
drop function if exists public.take_kept_deposit(), public._kept_deposit_take(uuid, uuid, text, date), public.keep_deposit(uuid, date), public.deposit_lost(uuid),
  public.stop_keeping_deposit(uuid), public.move_deposit(uuid, uuid), public.public_deposit_moved(uuid, uuid), public._deposit_paid_on(boolean, numeric, numeric);
alter table public.kept_deposits rename to kept_deposits_old;

-- invoice_collected goes on counting deposits that have already moved, so invoices already paid stay paid
create or replace function public.invoice_collected(p_inv uuid) returns numeric
language sql stable security definer set search_path to 'public' as $function$
with inv_t as (
  select j.id, j.kind, j.status, j.created_at, j.booking_ids, j.lines, j.total
  from invoices j
  where j.status <> 'void'
    and j.booking_ids && (select booking_ids from invoices where id = p_inv)),
bk_t as (
  select b.id, b.deposit_paid, b.deposit_amount, b.payments
  from game_bookings b where b.id in (select unnest(booking_ids) from invoices where id = p_inv)),
money as (
  select b.id,
    (case when b.deposit_paid then coalesce(b.deposit_amount,0) else 0 end)
    + (select coalesce(sum(d.amount),0) from kept_deposits_old d where d.from_booking = b.id and d.status = 'used')
    + (select coalesce(sum((p->>'amount')::numeric),0)
         from jsonb_array_elements(case jsonb_typeof(b.payments) when 'array' then b.payments
                when 'string' then (b.payments #>> '{}')::jsonb else '[]'::jsonb end) p
        where not (p->>'method'='invoice' and coalesce(p->>'status','')='pending')) as amt
  from bk_t b),
lt as (
  select j.id inv_id, (case when j.kind='deposit' then 0 else 1 end) k1, j.created_at, (l->>'booking_id')::uuid bid,
         sum(coalesce((l->>'amount')::numeric,0)) amt
  from inv_t j cross join lateral jsonb_array_elements(case jsonb_typeof(j.lines) when 'array' then j.lines else '[]'::jsonb end) l
  where coalesce(l->>'booking_id','') <> ''
  group by 1,2,3,4)
select case
  when not exists (select 1 from lt where lt.inv_id = p_inv)
    then (select coalesce(sum(m.amt),0) from money m)
  else (select coalesce(sum(greatest(0, least(mine.amt,
          m.amt - coalesce((select sum(least(greatest(e.amt,0), m.amt)) from lt e
             where e.bid = mine.bid and e.inv_id <> p_inv
               and (e.k1, e.created_at, e.inv_id::text) < (mine.k1, mine.created_at, mine.inv_id::text)),0)))),0)
        from lt mine join money m on m.id = mine.bid
        where mine.inv_id = p_inv)
end
$function$;

create or replace function public.past_open_client_ids() returns setof uuid
language sql stable security definer set search_path to 'public' as $function$
  select c.id from public.clients c where c.created_at >= public.past_lock_since()
  union
  select b.client_id from public.game_bookings b where b.client_id is not null and b.booking_date >= public.past_lock_since()
  union
  select i.client_id from public.client_interactions i
   where i.client_id is not null and (i.created_at >= public.past_lock_since() or (i.to_do and not coalesce(i.to_do_done, false))) $function$;

commit;
