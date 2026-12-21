-- 22 Dec 2026: fix for gift voucher requests failing since 21 Dec 8:50pm NZ.
-- Cause: public_get_client_id now returns a one-time token (2026-12-21_public_client_tokens.sql),
-- and book/gift_voucher_request.html saves that token as vouchers.client_id, which is not a real
-- customer, so the database refused the voucher ("violates foreign key vouchers_client_id_fkey").
-- Fix: the same token swap that game_bookings already has. Website (anon) inserts only; staff unchanged.
-- Fires before before_public_voucher_request (triggers run in name order).
create trigger before_a_public_client_token
  before insert on public.vouchers
  for each row execute function public.swap_public_client_token();
