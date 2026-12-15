-- App test fix B2 (finding #45, voucher money). APPLIED 15 Dec 2026 on Keren's yes (migration voucher_price_check; btb-public v7 deployed, checked same as this repo file).
-- Goes with the btb-public v7 change (edge-functions/btb-public/index.ts): both go on together.
--
-- Before: the online price check accepted a voucher code that was already used on another booking, and never
-- checked how much a voucher took off. A customer could reuse a used code, or take off more than it's worth,
-- and the only sign was an error log after the booking.
-- After: the booking still goes through (as now, the price check never stops a customer), but staff see a
-- warning on the booking when the voucher was already used, or when it takes off more than it's worth.
-- Unchanged: vouchers with no payment recorded still work online (Keren to decide separately).

create or replace function public.guard_online_booking()
returns trigger
language plpgsql security definer
set search_path to 'public'
as $function$
declare
  base numeric; pos numeric := 0; neg numeric := 0; expected numeric;
  a jsonb; lbl text; v_code text; flags text[] := '{}'::text[]; recent int;
  vr record; cap numeric;
begin
  if coalesce(auth.role(), '') <> 'anon' or new.source is distinct from 'online' then
    return new;
  end if;
  if new.client_id is not null then
    select count(*) into recent from public.game_bookings b
      where b.client_id = new.client_id and b.source = 'online' and b.created_at > now()::timestamp - interval '1 hour';
    if recent >= 20 then
      raise exception 'RATE_LIMIT: too many bookings from you in the last hour — please call us' using errcode = 'P0001';
    end if;
  end if;
  select count(*) into recent from public.game_bookings b
    where b.source = 'online' and b.created_at > now()::timestamp - interval '10 minutes';
  if recent >= 60 then
    raise exception 'RATE_LIMIT: booking is very busy right now — please try again shortly or call us' using errcode = 'P0001';
  end if;
  new.staff_notes := '[]';
  begin
    if new.status in ('confirmed', 'requested') and new.game_id is not null then
      base := public.btb_game_base_price(new.game_id, new.players_booked);
      if base is not null then
        begin
          if new.addons is not null and new.addons <> '' then
            for a in select x from jsonb_array_elements(new.addons::jsonb) x loop
              if coalesce((a->>'amount')::numeric, 0) >= 0 then
                pos := pos + coalesce((a->>'amount')::numeric, 0);
              else
                neg := neg + (a->>'amount')::numeric;
                lbl := coalesce(a->>'label', '');
                if lbl ilike 'Voucher %' then
                  v_code := btrim(substr(lbl, 9));
                  select vv.status, vv.type, vv.value, vv.players, vv.game_id into vr
                    from public.vouchers vv where upper(vv.code) = upper(v_code) limit 1;
                  if not found or vr.status not in ('active', 'used') then
                    flags := array_append(flags, '⚠ Price check: voucher "' || v_code || '" isn''t a paid voucher'::text);
                  elsif vr.status = 'used' then
                    flags := array_append(flags, ('⚠ Voucher "' || v_code || '" was already used on another booking — please check')::text);
                  else
                    cap := case when vr.type = 'amount' then coalesce(vr.value, 0)
                                else coalesce(nullif(vr.value, 0),
                                       public.btb_game_base_price(coalesce(vr.game_id, new.game_id), coalesce(vr.players, 1))) end;
                    if cap is not null and -(a->>'amount')::numeric > cap + 1 then
                      flags := array_append(flags, ('⚠ Voucher "' || v_code || '" took off $' || round(-(a->>'amount')::numeric, 2)::text
                                 || ' but it is only worth $' || round(cap, 2)::text || ' — please check')::text);
                    end if;
                  end if;
                else
                  flags := array_append(flags, ('⚠ Price check: unexpected discount "' || lbl || '"')::text);
                end if;
              end if;
            end loop;
          end if;
        exception when others then
          flags := array_append(flags, '⚠ Price check: couldn''t read the add-ons'::text);
        end;
        expected := greatest(0, base + pos + neg);
        if abs(coalesce(new.total_amount, 0) - expected) > 1 then
          flags := array_append(flags, ('⚠ Price check: booking page sent $' || coalesce(new.total_amount, 0)::text
                             || ' but the price list says $' || expected::text || ' — please check')::text);
        end if;
      end if;
    end if;
  exception when others then
    -- never let the price check stop a customer's booking
    flags := array_append(flags, '⚠ Price check could not run — please check the price'::text);
  end;
  if coalesce(array_length(flags, 1), 0) > 0 then
    new.staff_notes := to_jsonb(flags)::text;
  end if;
  return new;
end $function$;
