-- 2026-12-21_money_records_lock.sql
-- Keren's Option B (app review, security item 2, 21 Dec 2026): money records are protected by the database, not
-- only by the screens.
--   Owners, admins and managers (can_manage_money): change anything, as before.
--   Every other staff login:
--     products     - can't add, delete or change products or prices; stock_qty can still change (sales take stock off).
--     quick_sales  - can add sales and change a sale's notes; can't change or delete a sale otherwise.
--     vouchers     - can add unpaid (requested) vouchers; can use a voucher on a sale or booking and undo that
--                    (status active <-> used, used_at, used_on_booking); can link a client, add notes and a design.
--                    Can't mark paid, mark unpaid, cancel, reinstate, change the value or delete.
--                    The front desk login can mark a voucher paid with a staff PIN: activate_voucher_with_pin().
--                    Giveaway ($0) vouchers stay owners and managers only.
--     enquiry_templates - read only.
--     cl_cashups   - saved only through save_cashup_with_pin(), which checks the PIN and saves it under that person.
-- Customer pages, server jobs and edge functions (no staff login) are not affected.

create or replace function public.can_manage_money()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.is_admin_or_manager(), false) or coalesce(public.is_owner(), false)
$$;
revoke all on function public.can_manage_money() from public, anon;
grant execute on function public.can_manage_money() to authenticated;

-- ---------- products ----------
drop policy if exists authenticated_all_products on public.products;
drop policy if exists products_staff_read on public.products;
drop policy if exists products_money_insert on public.products;
drop policy if exists products_staff_update on public.products;
drop policy if exists products_money_delete on public.products;
create policy products_staff_read   on public.products for select to authenticated using ((select public.is_staff()));
create policy products_money_insert on public.products for insert to authenticated with check ((select public.can_manage_money()));
create policy products_staff_update on public.products for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy products_money_delete on public.products for delete to authenticated using ((select public.can_manage_money()));

create or replace function public.guard_products_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.can_manage_money() then return new; end if;
  if (to_jsonb(new) - 'stock_qty' - 'updated_at') is distinct from (to_jsonb(old) - 'stock_qty' - 'updated_at') then
    raise exception 'Only owners and managers can change products and prices. (Stock still goes down with sales.)' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists guard_products_update on public.products;
create trigger guard_products_update before update on public.products for each row execute function public.guard_products_update();

-- ---------- quick_sales ----------
drop policy if exists authenticated_all_quick_sales on public.quick_sales;
drop policy if exists quick_sales_staff_read on public.quick_sales;
drop policy if exists quick_sales_staff_insert on public.quick_sales;
drop policy if exists quick_sales_staff_update on public.quick_sales;
drop policy if exists quick_sales_money_delete on public.quick_sales;
create policy quick_sales_staff_read   on public.quick_sales for select to authenticated using ((select public.is_staff()));
create policy quick_sales_staff_insert on public.quick_sales for insert to authenticated with check ((select public.is_staff()));
create policy quick_sales_staff_update on public.quick_sales for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy quick_sales_money_delete on public.quick_sales for delete to authenticated using ((select public.can_manage_money()));

create or replace function public.guard_quick_sales_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.can_manage_money() then return new; end if;
  if (to_jsonb(new) - 'notes') is distinct from (to_jsonb(old) - 'notes') then
    raise exception 'Only owners and managers can change a sale after it is saved.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists guard_quick_sales_update on public.quick_sales;
create trigger guard_quick_sales_update before update on public.quick_sales for each row execute function public.guard_quick_sales_update();

-- ---------- vouchers ----------
drop policy if exists authenticated_all_vouchers on public.vouchers;
drop policy if exists vouchers_staff_read on public.vouchers;
drop policy if exists vouchers_staff_insert on public.vouchers;
drop policy if exists vouchers_staff_update on public.vouchers;
drop policy if exists vouchers_money_delete on public.vouchers;
create policy vouchers_staff_read on public.vouchers for select to authenticated using ((select public.is_staff()));
create policy vouchers_staff_insert on public.vouchers for insert to authenticated with check (
  (select public.is_staff()) and (
    (select public.can_manage_money())
    or (status = 'requested' and coalesce(paid_amount, 0) = 0 and paid_at is null and used_at is null and used_on_booking is null)
  ));
create policy vouchers_staff_update on public.vouchers for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy vouchers_money_delete on public.vouchers for delete to authenticated using ((select public.can_manage_money()));

create or replace function public.guard_vouchers_update()
returns trigger language plpgsql security definer set search_path = public as $$
declare keep text[] := array['status','used_at','used_on_booking','client_id','notes','design_image_path','design_sent_at'];
        o jsonb := to_jsonb(old); n jsonb := to_jsonb(new); k text;
begin
  if auth.uid() is null or public.can_manage_money() or current_setting('btb.voucher_pin_ok', true) = '1' then return new; end if;
  foreach k in array keep loop o := o - k; n := n - k; end loop;
  if o is distinct from n
     or (new.status is distinct from old.status and not (old.status in ('active','used') and new.status in ('active','used'))) then
    raise exception 'Only owners and managers can change a voucher''s value or payment. At the front desk, Mark paid asks for a staff PIN.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists guard_vouchers_update on public.vouchers;
create trigger guard_vouchers_update before update on public.vouchers for each row execute function public.guard_vouchers_update();

-- Mark a voucher paid. Owners, admins and managers: no PIN needed. The front desk login: with a staff PIN
-- (check_staff_pin, the same lock after 5 wrong tries). The person's name goes in the voucher's notes.
create or replace function public.activate_voucher_with_pin(
  p_voucher_id uuid, p_staff_id uuid, p_pin text,
  p_paid_amount numeric, p_how_paid text, p_paid_at timestamptz, p_ref text default null)
returns json language plpgsql security definer set search_path = public as $$
declare chk json; nm text; v public.vouchers%rowtype; tabs text;
begin
  if not public.is_staff() then return json_build_object('ok', false, 'msg', 'Please log in.'); end if;
  if not public.can_manage_money() then
    select allowed_tabs into tabs from public.user_roles where id = auth.uid();
    if coalesce(tabs, '') not like '%"front_desk"%' then
      return json_build_object('ok', false, 'msg', 'Only owners and managers, or the front desk with a staff PIN, can mark a voucher paid.');
    end if;
    if coalesce(p_how_paid, '') ilike '%giveaway%' or coalesce(p_paid_amount, 0) <= 0 then
      return json_build_object('ok', false, 'msg', 'Giveaway and $0 vouchers can only be made by an owner or manager.');
    end if;
  end if;
  chk := public.check_staff_pin(p_staff_id, p_pin);
  if coalesce((chk->>'ok')::boolean, false) is not true then return chk; end if;
  nm := chk->>'name';
  perform set_config('btb.voucher_pin_ok', '1', true);
  update public.vouchers set status = 'active', paid_amount = p_paid_amount, how_paid = p_how_paid, paid_at = coalesce(p_paid_at, now()),
         notes = concat_ws(' · ', nullif(notes, ''), nullif('Paid ref: ' || nullif(trim(coalesce(p_ref, '')), ''), 'Paid ref: '),
                           'Marked paid by ' || coalesce(nm, 'staff') || ' (staff PIN) ' || to_char(now() at time zone 'Pacific/Auckland', 'DD Mon YYYY'))
   where id = p_voucher_id and status = 'requested'
   returning * into v;
  perform set_config('btb.voucher_pin_ok', '', true);
  if v.id is null then return json_build_object('ok', false, 'msg', 'That voucher is not waiting to be paid (it may already be paid).'); end if;
  return json_build_object('ok', true, 'name', nm, 'voucher', to_jsonb(v));
end $$;
revoke all on function public.activate_voucher_with_pin(uuid, uuid, text, numeric, text, timestamptz, text) from public, anon;
grant execute on function public.activate_voucher_with_pin(uuid, uuid, text, numeric, text, timestamptz, text) to authenticated;

-- ---------- enquiry_templates ----------
drop policy if exists "authenticated write templates" on public.enquiry_templates;
drop policy if exists enquiry_templates_money_write on public.enquiry_templates;
create policy enquiry_templates_money_write on public.enquiry_templates for all to authenticated
  using ((select public.can_manage_money())) with check ((select public.can_manage_money()));

-- ---------- cl_cashups ----------
drop policy if exists cl_cashups_insert on public.cl_cashups;
create policy cl_cashups_insert on public.cl_cashups for insert to authenticated with check ((select public.can_manage_money()));

create or replace function public.save_cashup_with_pin(p_staff_id uuid, p_pin text, p_row jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare chk json; r public.cl_cashups%rowtype;
begin
  if not public.is_staff() then return json_build_object('ok', false, 'msg', 'Please log in.'); end if;
  chk := public.check_staff_pin(p_staff_id, p_pin);
  if coalesce((chk->>'ok')::boolean, false) is not true then return chk; end if;
  insert into public.cl_cashups (cash_date, float_amount, cash_counted, eftpos_total, pos_cash, pos_eftpos, notes, done_by)
  values ((p_row->>'cash_date')::date, (p_row->>'float_amount')::numeric, (p_row->>'cash_counted')::numeric,
          (p_row->>'eftpos_total')::numeric, (p_row->>'pos_cash')::numeric, (p_row->>'pos_eftpos')::numeric,
          nullif(p_row->>'notes', ''), p_staff_id)
  returning * into r;
  return json_build_object('ok', true, 'name', chk->>'name', 'id', r.id);
end $$;
revoke all on function public.save_cashup_with_pin(uuid, text, jsonb) from public, anon;
grant execute on function public.save_cashup_with_pin(uuid, text, jsonb) to authenticated;
