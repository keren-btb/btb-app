-- 2026-12-22: "Voucher sent - awaiting payment" now changes by itself when the voucher is paid.
-- APPLIED 22 Dec 2026 on Keren's yes (migration voucher_sent_awaiting_payment_status).
--
-- Why: on 16 Dec Keren added the customer tag "Voucher sent - awaiting payment"
-- (status_1797391505486) and uses it instead of "Awaiting payment" once the voucher is
-- emailed. The 14 Dec trigger (sql/2026-12-14_voucher_client_status.sql) only knew
-- "Awaiting payment" (status_1796606867543), so when Daisy Carruthers' voucher was marked
-- paid on 18 Dec her tag stayed on "Voucher sent - awaiting payment" and Keren changed it by hand.
--
-- What changes (everything else in the 14 Dec trigger stays the same):
-- * Voucher marked paid (any way: POS Mark paid, front desk Mark paid with a staff PIN,
--   Claude recording a payment, or a voucher saved as paid) and the customer has
--   "Voucher sent - awaiting payment" -> it becomes "Voucher paid for & sent"
--   (status_1796620246137). The tag itself says the voucher was sent, so this does not
--   wait for the app's own "design emailed" date.
-- * "Awaiting payment" keeps working as before (paid + design emailed -> "Voucher paid for & sent",
--   paid, not emailed yet -> "Fully paid", which becomes "Voucher paid for & sent" once emailed).
-- * Same safety checks as before: nothing changes while the customer has another voucher
--   still waiting for payment, or an Awaiting payment / Deposit paid tag that came from a booking.
-- * Voucher marked unpaid again: "Voucher paid for & sent" goes back to
--   "Voucher sent - awaiting payment" when the voucher had been emailed, otherwise to
--   "Awaiting payment" (before, it always went back to "Awaiting payment").
-- * Never stops a voucher from saving.

create or replace function public.trg_voucher_client_status()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare cur text[]; auto text[]; nxt text[]; paid boolean; was_paid boolean;
  s_await constant text := 'status_1796606867543';       -- Awaiting payment
  s_sent_await constant text := 'status_1797391505486';  -- Voucher sent - awaiting payment
  s_paid_sent constant text := 'status_1796620246137';   -- Voucher paid for & sent
  s_back text;
begin
  if new.client_id is null then return null; end if;
  begin
    paid := new.paid_at is not null and new.status in ('active','used');
    was_paid := tg_op = 'UPDATE' and old.paid_at is not null and old.status in ('active','used');
    select coalesce(statuses,'{}'), coalesce(auto_statuses,'{}') into cur, auto
      from public.clients where id = new.client_id;
    if not found then return null; end if;
    nxt := cur;

    if paid and (not was_paid or (old.design_sent_at is null and new.design_sent_at is not null)) then
      if auto && array[s_await,'status_deposit_paid']
         or exists (select 1 from public.vouchers v where v.client_id = new.client_id
                     and v.id <> new.id and v.status = 'requested') then
        return null;
      end if;
      nxt := array_replace(nxt, s_sent_await, s_paid_sent);
      if new.design_sent_at is not null then
        nxt := array_replace(nxt, s_await, s_paid_sent);
        if not 'status_fully_paid' = any(auto) then
          nxt := array_replace(nxt, 'status_fully_paid', s_paid_sent);
        end if;
      else
        nxt := array_replace(nxt, s_await, 'status_fully_paid');
      end if;
    elsif was_paid and new.status = 'requested' then
      s_back := case when new.design_sent_at is not null then s_sent_await else s_await end;
      nxt := array_replace(nxt, s_paid_sent, s_back);
      if not 'status_fully_paid' = any(auto) then
        nxt := array_replace(nxt, 'status_fully_paid', s_await);
      end if;
    end if;

    if nxt is distinct from cur then
      update public.clients set statuses = public.sort_client_status_ids(nxt)
       where id = new.client_id;
    end if;
  exception when others then
    raise warning 'voucher client status not updated: %', sqlerrm;
  end;
  return null;
end $$;

revoke execute on function public.trg_voucher_client_status() from public, anon, authenticated;
-- The trigger itself (trg_voucher_client_status on public.vouchers) is unchanged.
