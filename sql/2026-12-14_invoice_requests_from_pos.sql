-- 2026-12-14 (Keren approved, Option A): the POS sale screen saves invoice requests the same way
-- as the customer's invoice form (invoice_request.html → btb-public 'invoice_request').
-- 1) Any staff login may ADD an invoice request (they still can't see, change or delete them:
--    the existing invoice_requests_admin policy keeps those to admins and managers).
-- 2) A request made from a POS sale links to that sale, so the Invoices page can build its lines.
alter table public.invoice_requests
  add column if not exists quick_sale_id uuid references public.quick_sales(id) on delete set null;

drop policy if exists invoice_requests_staff_insert on public.invoice_requests;
create policy invoice_requests_staff_insert on public.invoice_requests
  for insert to authenticated
  with check (public.current_user_role() is not null and status = 'new' and invoice_id is null);
