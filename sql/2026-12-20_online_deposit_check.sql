-- App test fix B13 (finding #47). APPLIED 20 Dec 2026 as migration online_deposit_check, on Keren's yes.
-- Before: the booking page works out the deposit (Settings > Booking config: $35 fixed now) and sends it with the
--   booking, and the database took whatever was sent. Someone sending their booking straight to the database could
--   set their own deposit to $0, and the confirmation email would then ask for no deposit.
-- After: for online bookings and requests, the database works the deposit out the same way the page does
--   (fixed: the set amount, but no more than the total; percent: that share of the total). If what was sent is
--   different, it uses the right amount and adds a note for staff: "Deposit changed from $X to $Y". Bookings are
--   never refused for this. Staff bookings in BtB App are not touched.

create or replace function public.guard_online_booking()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  base numeric; pos numeric := 0; neg numeric := 0; expected numeric;
  a jsonb; lbl text; v_code text; flags text[] := '{}'::text[]; recent int;
  vr record; cap numeric;
  cfg jsonb; dep_type text; dep_amt numeric; dep_ok numeric;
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
  -- B13: the deposit is worked out here the same way the booking page does it
  begin
    if new.status in ('confirmed', 'requested') then
      select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end
        into cfg from public.settings where key = 'btb_booking_config';
      dep_type := coalesce(cfg->>'depositType', 'fixed');
      dep_amt := coalesce(nullif(cfg->>'depositAmount', '')::numeric, 0);
      dep_ok := case when dep_type = 'percent' then round(coalesce(new.total_amount, 0) * dep_amt / 100, 2)
                     else least(dep_amt, greatest(coalesce(new.total_amount, 0), 0)) end;
      if new.deposit_amount is null or abs(new.deposit_amount - dep_ok) > 0.01 then
        flags := array_append(flags, ('⚠ Deposit changed from $' || coalesce(round(new.deposit_amount, 2)::text, 'none')
                   || ' to $' || round(dep_ok, 2)::text || ' (the booking page sent a different amount)')::text);
        new.deposit_amount := dep_ok;
      end if;
    end if;
  exception when others then
    flags := array_append(flags, '⚠ Deposit check could not run — please check the deposit'::text);
  end;
  if coalesce(array_length(flags, 1), 0) > 0 then
    new.staff_notes := to_jsonb(flags)::text;
  end if;
  return new;
end $function$;
