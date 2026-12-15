-- App test fix B1 (finding #1): invoices counted the deposit twice.
-- APPLIED 15 Dec 2026 on Keren's yes (migration invoice_deposit_counted_twice). Checked after: all 4 invoices unchanged.
--
-- Before: a full invoice that already takes the deposit off ("Less deposit" line, because the deposit had its own
-- deposit invoice) still counted the deposit as paid again. Example: $140 game, $35 deposit invoice paid,
-- full invoice for $105 showed $35 paid and $70 due (really $105 due). A game split across two invoices
-- had all its money credited to both.
-- After: each game's money is shared out between the invoices it is on: deposit invoices first, then the
-- others in the order they were made, each taking no more than its own lines for that game.
-- An invoice with no per-game lines works exactly as before.
-- Checked 15 Dec 2026: the 4 invoices in the app today come out the same as now (3 paid, 1 draft $0).

create or replace function public.invoice_collected(p_inv uuid)
returns numeric
language sql stable security definer
set search_path to 'public'
as $$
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
$$;
revoke all on function public.invoice_collected(uuid) from public, anon;
grant execute on function public.invoice_collected(uuid) to authenticated;

create or replace function public.sync_invoices_from_booking()
returns trigger
language plpgsql security definer
set search_path to 'public'
as $function$
declare inv record; collected numeric; newpaid numeric;
begin
  for inv in select id, total, status, paid_amount, booking_ids from invoices
             where new.id = any(booking_ids) and status <> 'void' loop
    begin
      collected := public.invoice_collected(inv.id);
      newpaid := round(least(coalesce(inv.total,0), coalesce(collected,0)), 2);
      if newpaid is distinct from coalesce(inv.paid_amount,0) then
        update invoices set
          paid_amount = newpaid,
          status = case when status = 'draft' then status
                        when total > 0 and newpaid >= total then 'paid'
                        when status = 'paid' then 'sent'
                        else status end,
          paid_at = case when status <> 'draft' and total > 0 and newpaid >= total then coalesce(paid_at, now()) else paid_at end,
          updated_at = now()
        where id = inv.id;
      end if;
    exception when others then
      raise warning 'sync_invoices_from_booking: invoice % not updated: %', inv.id, sqlerrm;
    end;
  end loop;
  return new;
end $function$;
