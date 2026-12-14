-- 2026-12-14: paying for a voucher updates the client's status by itself.
--
-- * Paid and design emailed  -> "Voucher paid for & sent" (status_1796620246137)
-- * Paid, not yet emailed    -> "Fully paid"; becomes paid & sent once emailed
-- * Only replaces "Awaiting payment" (or the "Fully paid" this put there).
-- * Leaves the client alone if they still owe: another voucher not paid yet,
--   or an Awaiting payment / Deposit paid badge that came from their bookings.
-- * Marking a voucher unpaid again puts "Awaiting payment" back.
-- * Never stops a voucher from saving.

create or replace function public.trg_voucher_client_status()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare cur text[]; auto text[]; nxt text[]; paid boolean; was_paid boolean;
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
      if auto && array['status_1796606867543','status_deposit_paid']
         or exists (select 1 from public.vouchers v where v.client_id = new.client_id
                     and v.id <> new.id and v.status = 'requested') then
        return null;
      end if;
      if new.design_sent_at is not null then
        nxt := array_replace(nxt, 'status_1796606867543', 'status_1796620246137');
        if not 'status_fully_paid' = any(auto) then
          nxt := array_replace(nxt, 'status_fully_paid', 'status_1796620246137');
        end if;
      else
        nxt := array_replace(nxt, 'status_1796606867543', 'status_fully_paid');
      end if;
    elsif was_paid and new.status = 'requested' then
      nxt := array_replace(nxt, 'status_1796620246137', 'status_1796606867543');
      if not 'status_fully_paid' = any(auto) then
        nxt := array_replace(nxt, 'status_fully_paid', 'status_1796606867543');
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

drop trigger if exists trg_voucher_client_status on public.vouchers;
create trigger trg_voucher_client_status
  after insert or update of status, paid_at, design_sent_at on public.vouchers
  for each row execute function public.trg_voucher_client_status();
