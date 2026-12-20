-- 2026-12-19: booking_invoices(from, to) — which bookings are on an invoice that has been sent (or paid),
-- so the calendar and the front desk can show "Invoiced · due 22 Dec" instead of "$385 owing".
--
-- Why a function: only owners/managers can read the invoices table (rule invoices_admin), so the
-- front desk login and game master logins can't see that a booking is invoiced. This gives any
-- staff login just these few things for bookings in a date range:
--   invoice number, kind (full / deposit / other), status (sent / paid), due date, total, amount paid.
-- No customer details, no invoice lines, no public link. Drafts and voided invoices are left out.
-- The invoices table and its rule are not changed.
--
-- To undo: drop function public.booking_invoices(date, date);

create or replace function public.booking_invoices(p_from date, p_to date)
returns table (booking_id uuid, invoice_number text, kind text, status text,
               due_date date, total numeric, paid_amount numeric)
language sql stable security definer set search_path = public as $$
  select b.id, i.invoice_number, i.kind, i.status, i.due_date, i.total, coalesce(i.paid_amount, 0)
  from public.invoices i
  join public.game_bookings b on b.id = any(i.booking_ids)
  where public.is_staff()
    and i.status in ('sent', 'paid')
    and b.booking_date between p_from and least(p_to, p_from + 400)
$$;
revoke all on function public.booking_invoices(date, date) from public, anon;
grant execute on function public.booking_invoices(date, date) to authenticated, service_role;
