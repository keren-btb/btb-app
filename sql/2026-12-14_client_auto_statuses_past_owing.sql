-- 2026-12-14 (b): a booking whose day has passed but isn't fully paid keeps the
-- client's payment badge (Awaiting payment / Deposit paid) until it is fully paid.
-- Booked still only counts confirmed bookings from today on.
-- Past bookings (confirmed or completed) that are fully paid no longer count.

create or replace function public.client_auto_status_ids(p_client uuid)
returns text[] language plpgsql stable security definer set search_path to 'public' as $$
declare cfg jsonb; dtype text; damt numeric; tot numeric := 0; col numeric := 0;
        n_up int := 0; n_owing int := 0; r record; dep numeric; pays jsonb; res text[] := '{}';
        b_tot numeric; b_col numeric; upcoming boolean;
        today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  begin
    select value::jsonb into cfg from public.settings where key='btb_booking_config';
  exception when others then cfg := null; end;
  dtype := coalesce(cfg->>'depositType','fixed');
  damt := coalesce(nullif(cfg->>'depositAmount','')::numeric, 35);
  for r in select status, booking_date, total_amount, deposit_amount, deposit_paid, payments
             from public.game_bookings
            where client_id = p_client and status in ('confirmed','completed')
  loop
    b_tot := coalesce(r.total_amount, 0);
    dep := coalesce(r.deposit_amount, case when dtype='percent' then round(b_tot*damt/100, 2) else least(damt, b_tot) end);
    begin
      pays := case when r.payments is null then '[]'::jsonb
                   when jsonb_typeof(r.payments)='string' then (r.payments #>> '{}')::jsonb
                   else r.payments end;
      if jsonb_typeof(pays) <> 'array' then pays := '[]'; end if;
    exception when others then pays := '[]'; end;
    b_col := (case when r.deposit_paid then dep else 0 end)
           + coalesce((select sum(nullif(p->>'amount','')::numeric) from jsonb_array_elements(pays) p
                        where not (p->>'method' = 'invoice' and p->>'status' = 'pending')), 0);
    upcoming := r.status = 'confirmed' and (r.booking_date is null or r.booking_date >= today);
    if upcoming then
      n_up := n_up + 1; tot := tot + b_tot; col := col + b_col;
    elsif b_tot > 0 and b_col < b_tot - 0.005 then
      -- past (or completed) and still owing: keeps the payment badge
      n_owing := n_owing + 1; tot := tot + b_tot; col := col + b_col;
    end if;
  end loop;
  if n_up > 0 then res := array['booked']; end if;
  if (n_up > 0 or n_owing > 0) and tot > 0 then
    if col >= tot - 0.005 then res := res || 'status_fully_paid'::text;
    elsif col > 0 then res := res || 'status_deposit_paid'::text;
    else res := res || 'status_1796606867543'::text; -- Awaiting payment
    end if;
  end if;
  return res;
end $$;

revoke all on function public.client_auto_status_ids(uuid) from public, anon, authenticated;
grant execute on function public.client_auto_status_ids(uuid) to service_role;

-- Bring every client up to date with the new rule.
select public.refresh_client_auto_statuses(id) from public.clients;
