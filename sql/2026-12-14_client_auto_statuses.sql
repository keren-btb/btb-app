-- 2026-12-14: the app puts Booked, Awaiting payment, Deposit paid and Fully paid
-- on clients by itself, from their bookings' payment records.
--
-- * Looks at the client's confirmed bookings from today on (NZ date).
--   Booked = at least one such booking.
--   Money: adds up every such booking's total and what has been paid
--   (deposit if ticked paid + payments, leaving out invoices still pending),
--   the same sum POS uses. Nothing paid = Awaiting payment; some paid =
--   Deposit paid; all paid = Fully paid.
-- * clients.auto_statuses remembers which statuses the app itself added.
--   The app only ever takes off statuses it added; anything ticked by hand stays.
-- * Runs whenever a booking is added, changed or deleted, and once a night
--   (so badges come off after the booking day has passed).
-- * The booking-completed rule now adds Complete to the list instead of
--   replacing all the client's statuses.

alter table public.clients add column if not exists auto_statuses text[] not null default '{}';

-- New statuses in Settings (only if not there already), after Awaiting payment.
do $$
declare v jsonb; i int; extra jsonb := '[]';
begin
  select value::jsonb into v from public.settings where key='btb_statuses';
  if v is null then return; end if;
  if not exists (select 1 from jsonb_array_elements(v) e where e->>'id'='status_deposit_paid') then
    extra := extra || '[{"id":"status_deposit_paid","label":"Deposit paid","emoji":"💵"}]';
  end if;
  if not exists (select 1 from jsonb_array_elements(v) e where e->>'id'='status_fully_paid') then
    extra := extra || '[{"id":"status_fully_paid","label":"Fully paid","emoji":"💯"}]';
  end if;
  if jsonb_array_length(extra)=0 then return; end if;
  select o-1 into i from jsonb_array_elements(v) with ordinality t(e,o) where e->>'id'='status_1796606867543';
  if i is null then v := v || extra;
  else v := (select coalesce(jsonb_agg(e order by o),'[]') from jsonb_array_elements(v) with ordinality t(e,o) where o-1<=i)
           || extra
           || (select coalesce(jsonb_agg(e order by o),'[]') from jsonb_array_elements(v) with ordinality t(e,o) where o-1>i);
  end if;
  update public.settings set value = v::text where key='btb_statuses';
end $$;

-- Puts status ids in the same order as the Settings list.
create or replace function public.sort_client_status_ids(p text[])
returns text[] language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(s order by coalesce(o, 999), s), '{}')
  from (select distinct s from unnest(coalesce(p,'{}')) s where s is not null and s <> 'no_contact') x
  left join (select e->>'id' id, o
               from jsonb_array_elements(coalesce((select value::jsonb from public.settings where key='btb_statuses'),'[]'::jsonb)) with ordinality t(e,o)) st on st.id = x.s
$$;

-- What the app would set for one client, from their bookings.
create or replace function public.client_auto_status_ids(p_client uuid)
returns text[] language plpgsql stable security definer set search_path to 'public' as $$
declare cfg jsonb; dtype text; damt numeric; tot numeric := 0; col numeric := 0; n int := 0;
        r record; dep numeric; pays jsonb; res text[] := '{}';
begin
  begin
    select value::jsonb into cfg from public.settings where key='btb_booking_config';
  exception when others then cfg := null; end;
  dtype := coalesce(cfg->>'depositType','fixed');
  damt := coalesce(nullif(cfg->>'depositAmount','')::numeric, 35);
  for r in select total_amount, deposit_amount, deposit_paid, payments
             from public.game_bookings
            where client_id = p_client and status = 'confirmed'
              and (booking_date is null or booking_date >= (now() at time zone 'Pacific/Auckland')::date)
  loop
    n := n + 1;
    tot := tot + coalesce(r.total_amount, 0);
    dep := coalesce(r.deposit_amount, case when dtype='percent' then round(coalesce(r.total_amount,0)*damt/100, 2)
                                           else least(damt, coalesce(r.total_amount,0)) end);
    begin
      pays := case when r.payments is null then '[]'::jsonb
                   when jsonb_typeof(r.payments)='string' then (r.payments #>> '{}')::jsonb
                   else r.payments end;
      if jsonb_typeof(pays) <> 'array' then pays := '[]'; end if;
    exception when others then pays := '[]'; end;
    col := col + (case when r.deposit_paid then dep else 0 end)
               + coalesce((select sum(nullif(p->>'amount','')::numeric) from jsonb_array_elements(pays) p
                            where not (p->>'method' = 'invoice' and p->>'status' = 'pending')), 0);
  end loop;
  if n = 0 then return res; end if;
  res := array['booked'];
  if tot > 0 then
    if col >= tot - 0.005 then res := res || 'status_fully_paid'::text;
    elsif col > 0 then res := res || 'status_deposit_paid'::text;
    else res := res || 'status_1796606867543'::text; -- Awaiting payment
    end if;
  end if;
  return res;
end $$;

-- Brings one client's automatic statuses up to date. Never takes off a status ticked by hand.
create or replace function public.refresh_client_auto_statuses(p_client uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare cur text[]; old_auto text[]; new_auto text[]; nxt text[]; keep_auto text[];
begin
  if p_client is null then return; end if;
  select statuses, auto_statuses into cur, old_auto from public.clients where id = p_client;
  if not found then return; end if;
  new_auto := public.client_auto_status_ids(p_client);
  -- take off only what the app added earlier and no longer applies
  nxt := array(select s from unnest(cur) s where not (s = any(old_auto) and not s = any(new_auto)));
  -- the app looks after: what it added before and still applies, plus what it adds now
  keep_auto := array(select s from unnest(new_auto) s where s = any(old_auto) or not s = any(nxt));
  nxt := public.sort_client_status_ids(nxt || new_auto);
  update public.clients set statuses = nxt, auto_statuses = keep_auto
   where id = p_client and (statuses is distinct from nxt or auto_statuses is distinct from keep_auto);
end $$;

-- After any booking change. Never stops a booking from saving.
create or replace function public.trg_refresh_client_auto_statuses()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  begin
    if tg_op in ('UPDATE','DELETE') and old.client_id is not null then
      perform public.refresh_client_auto_statuses(old.client_id);
    end if;
    if tg_op in ('INSERT','UPDATE') and new.client_id is not null
       and (tg_op = 'INSERT' or new.client_id is distinct from old.client_id) then
      perform public.refresh_client_auto_statuses(new.client_id);
    end if;
  exception when others then
    raise warning 'client auto statuses not updated: %', sqlerrm;
  end;
  return null;
end $$;

drop trigger if exists trg_zz_client_auto_statuses on public.game_bookings;
create trigger trg_zz_client_auto_statuses
  after insert or update or delete on public.game_bookings
  for each row execute function public.trg_refresh_client_auto_statuses();

-- Keep the clients sync trigger, and when statuses are changed by hand,
-- forget "the app added this" for anything that was taken off.
create or replace function public.clients_sync_statuses()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if tg_op = 'INSERT' then
    if coalesce(array_length(new.statuses,1),0) > 0 then
      new.status := new.statuses[1];
    elsif coalesce(new.status,'') not in ('','no_contact') then
      new.statuses := array[new.status];
    end if;
  else
    if new.statuses is distinct from old.statuses then
      new.statuses := coalesce(new.statuses,'{}');
      new.status := coalesce(new.statuses[1],'no_contact');
    elsif new.status is distinct from old.status then
      new.statuses := case when coalesce(new.status,'') in ('','no_contact') then '{}'::text[] else array[new.status] end;
    end if;
  end if;
  new.auto_statuses := array(select s from unnest(coalesce(new.auto_statuses,'{}')) s where s = any(new.statuses));
  return new;
end $$;

-- Booking completed: add Complete (and take off Incomplete booking) instead of replacing every status.
create or replace function public.sync_client_status_on_booking_complete()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.client_id is not null then
    if new.status = 'completed' and old.status is distinct from 'completed' then
      update public.clients
         set statuses = public.sort_client_status_ids(array_remove(statuses,'incomplete_booking') || 'complete'::text)
       where id = new.client_id;
    elsif old.status = 'completed' and new.status is distinct from 'completed' then
      update public.clients
         set statuses = public.sort_client_status_ids(array_remove(statuses,'complete') || 'incomplete_booking'::text)
       where id = new.client_id;
    end if;
  end if;
  return new;
end $$;

-- First run for existing clients. A status already ticked by hand that matches
-- the client's bookings is handed over to the app, so it moves along from now on.
update public.clients c
   set statuses = public.sort_client_status_ids(c.statuses || a.ids),
       auto_statuses = a.ids
  from (select id, public.client_auto_status_ids(id) ids from public.clients) a
 where a.id = c.id and coalesce(array_length(a.ids,1),0) > 0;

-- Nightly, so badges come off once the booking day has passed (13:30 UTC = 2:30am NZDT / 1:30am NZST).
select cron.unschedule('client-auto-statuses') where exists (select 1 from cron.job where jobname='client-auto-statuses');
select cron.schedule('client-auto-statuses', '30 13 * * *',
  $c$select public.refresh_client_auto_statuses(id) from public.clients where auto_statuses <> '{}' or id in (select client_id from public.game_bookings where status='confirmed' and client_id is not null)$c$);

revoke all on function public.sort_client_status_ids(text[]) from public, anon, authenticated;
revoke all on function public.client_auto_status_ids(uuid) from public, anon, authenticated;
revoke all on function public.refresh_client_auto_statuses(uuid) from public, anon, authenticated;
revoke all on function public.trg_refresh_client_auto_statuses() from public, anon, authenticated;
grant execute on function public.sort_client_status_ids(text[]) to service_role;
grant execute on function public.client_auto_status_ids(uuid) to service_role;
grant execute on function public.refresh_client_auto_statuses(uuid) to service_role;
grant select, insert, update, delete on public.clients to authenticated;
grant all on public.clients to service_role;
