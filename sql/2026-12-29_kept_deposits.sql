-- Keeping a cancelled booking's deposit for a new game (29 Dec 2026).
-- Keren: "if I mark a booking as canceled, I can choose to get deposit automatically transferred to a new game as long as it is booked by a certain date"
--  1. kept_deposits: one row for each deposit kept, moved or let go, with the date to book by. The money itself stays on the
--     cancelled booking until it moves, so it is only ever on one booking and is never counted twice.
--  2. When that customer's next booking is confirmed (online or by staff) in time, the deposit moves to it by itself, with the date
--     it was first paid, how, and the bank reference. Nothing here can stop a booking being saved.
--  3. keep_deposit, deposit_lost, stop_keeping_deposit and move_deposit: what the pages press. Owners, admins and managers only.
--     deposit_lost (Keren: "How do I mark that I am keeping deposit and they have lost it"): BtB keeps the deposit. The money stays where
--     it is, on the cancelled booking; the row says it was decided, who by and when.
--  4. A deposit that moved still counts on the invoice it was first paid on (invoice_collected).
--  5. A customer with a deposit waiting stays out of the past customer lock (past_open_client_ids).
-- Adds 1 table, 8 functions and 1 trigger, and updates 2 functions. No booking is changed by running this.
-- Undo: 2026-12-29_kept_deposits_undo.sql
begin;

create table if not exists public.kept_deposits (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  from_booking uuid references public.game_bookings(id) on delete set null,
  from_game text,
  from_date date,
  amount numeric not null check (amount > 0),
  book_by date, -- empty when BtB keeps it
  status text not null default 'waiting' check (status in ('waiting', 'used', 'stopped', 'lost')),
  -- checked at the end of the save, because the new booking is still going in when this is filled in
  used_on uuid references public.game_bookings(id) on delete set null deferrable initially deferred,
  kept_at timestamptz not null default now(),
  kept_by text,
  ended_at timestamptz,
  constraint kept_deposits_has_date check (status = 'lost' or book_by is not null or status = 'stopped')
);
-- one decision at a time for a booking: waiting for a new game, or lost
create unique index if not exists kept_deposits_one_open on public.kept_deposits (from_booking) where status in ('waiting', 'lost');
create index if not exists kept_deposits_client on public.kept_deposits (client_id) where status = 'waiting';
create index if not exists kept_deposits_used_on on public.kept_deposits (used_on);

alter table public.kept_deposits enable row level security;
revoke all on public.kept_deposits from public, anon, authenticated;
grant select on public.kept_deposits to authenticated;
grant all on public.kept_deposits to service_role;
-- anyone who can see the customer can see it; only the functions below can change it
drop policy if exists kept_deposits_read on public.kept_deposits;
create policy kept_deposits_read on public.kept_deposits for select to authenticated
  using (exists (select 1 from public.clients c where c.id = client_id) or (client_id is null and public.can_manage_money()));
drop trigger if exists zz_activity_log on public.kept_deposits;
create trigger zz_activity_log after insert or update or delete on public.kept_deposits for each row execute function public.log_activity();

-- the deposit paid on a booking: the amount saved, or the usual one if none was (the same sum the pages do)
create or replace function public._deposit_paid_on(p_paid boolean, p_amount numeric, p_total numeric) returns numeric
language plpgsql stable security definer set search_path to 'public' as $fn$
declare cfg jsonb; amt numeric;
begin
  if not coalesce(p_paid, false) then return 0; end if;
  if p_amount is not null then return greatest(p_amount, 0); end if;
  begin
    select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end into cfg
      from public.settings where key = 'btb_booking_config';
    amt := coalesce(nullif(cfg->>'depositAmount', '')::numeric, 35);
  exception when others then amt := 35; end;
  if cfg->>'depositType' = 'percent' then return round(coalesce(p_total, 0) * amt / 100, 2); end if;
  return least(amt, coalesce(p_total, 0));
end $fn$;

-- takes a kept deposit off the cancelled booking and gives back how it was paid. Null when it isn't there to take any more.
create or replace function public._kept_deposit_take(p_kept uuid, p_to uuid, p_to_game text, p_to_date date) returns jsonb
language plpgsql security definer set search_path to 'public' as $fn$
declare k public.kept_deposits; b public.game_bookings; amt numeric; ref text; res jsonb;
begin
  select * into k from public.kept_deposits where id = p_kept for update;
  if k.id is null or k.status <> 'waiting' or k.from_booking = p_to then return null; end if;
  select * into b from public.game_bookings where id = k.from_booking for update;
  amt := case when b.id is null then 0 else public._deposit_paid_on(b.deposit_paid, b.deposit_amount, b.total_amount) end;
  if amt <= 0 or b.status <> 'cancelled' then -- given back, or the booking is on again
    update public.kept_deposits set status = 'stopped', ended_at = now() where id = k.id;
    return null;
  end if;
  ref := coalesce(nullif(b.deposit_ref, ''), (select nullif(p.deposit_ref, '') from public.booking_private p where p.booking_id = b.id));
  res := jsonb_build_object('amount', amt, 'method', b.deposit_method, 'paid_at', b.deposit_paid_at, 'ref', ref, 'by', b.deposit_recorded_by,
    'note', '$' || to_char(amt, 'FM999990.00') || ' deposit moved here from ' || coalesce(b.game_name, 'a booking') || ', ' || to_char(b.booking_date, 'Dy FMDD Mon YYYY') || ', which was cancelled');
  -- first the record, so the old invoice still counts it when the old booking changes
  update public.kept_deposits set status = 'used', amount = amt, used_on = p_to, ended_at = now() where id = k.id;
  update public.game_bookings set deposit_paid = false, deposit_amount = null, deposit_method = null, deposit_paid_at = null, deposit_ref = null, deposit_recorded_by = null,
      staff_notes = public._past_join_notes(staff_notes, jsonb_build_array('$' || to_char(amt, 'FM999990.00') || ' deposit moved to ' || coalesce(p_to_game, 'a new booking') || coalesce(', ' || to_char(p_to_date, 'Dy FMDD Mon YYYY'), ''))::text),
      updated_at = now()
   where id = b.id;
  return res;
end $fn$;

-- a booking being confirmed takes the customer's waiting deposit, the one that runs out first
create or replace function public.take_kept_deposit() returns trigger
language plpgsql security definer set search_path to 'public' as $fn$
declare k uuid; t jsonb; booked date; asked numeric := new.deposit_amount;
begin
  begin
    if tg_op = 'UPDATE' then
      if new.status is not distinct from old.status then return new; end if;
      if old.status = 'cancelled' then -- the cancellation was taken back, so its deposit is no longer going anywhere
        update public.kept_deposits set status = 'stopped', ended_at = now() where from_booking = new.id and status in ('waiting', 'lost');
        return new;
      end if;
      if old.status in ('confirmed', 'completed') then return new; end if;
    end if;
    if new.status <> 'confirmed' or new.client_id is null or coalesce(new.deposit_paid, false) or new.booking_date < public.nz_today() then return new; end if;
    -- a package where another game already has a deposit paid, and this one was set to none
    if new.deposit_amount = 0 and new.group_booking_id is not null
       and exists (select 1 from public.game_bookings g where g.group_booking_id = new.group_booking_id and g.id <> new.id and g.deposit_paid) then return new; end if;
    booked := ((coalesce(new.created_at, now() at time zone 'utc') at time zone 'utc') at time zone 'Pacific/Auckland')::date;
    select d.id into k from public.kept_deposits d
     where d.client_id = new.client_id and d.status = 'waiting' and d.book_by >= booked
       and (new.total_amount is null or new.total_amount >= d.amount)
     order by d.book_by, d.kept_at limit 1;
    if k is null then return new; end if;
    t := public._kept_deposit_take(k, new.id, new.game_name, new.booking_date);
    if t is null then return new; end if;
    new.deposit_paid := true; new.deposit_amount := (t->>'amount')::numeric; new.deposit_method := t->>'method';
    new.deposit_paid_at := (t->>'paid_at')::timestamptz; new.deposit_ref := t->>'ref'; new.deposit_recorded_by := t->>'by';
    new.staff_notes := public._past_join_notes(new.staff_notes, jsonb_build_array((t->>'note')
      || case when asked > (t->>'amount')::numeric then '. $' || to_char(asked, 'FM999990.00') || ' was asked for, so $' || to_char(asked - (t->>'amount')::numeric, 'FM999990.00') || ' of that is still to pay' else '' end)::text);
  exception when others then
    raise warning 'kept deposit not moved: %', sqlerrm; -- the booking still goes in; the deposit stays waiting
  end;
  return new;
end $fn$;
-- zz: after the online checks have worked out the price and the usual deposit
drop trigger if exists zz_take_kept_deposit on public.game_bookings;
create trigger zz_take_kept_deposit before insert or update of status on public.game_bookings
  for each row execute function public.take_kept_deposit();

-- Keep a cancelled booking's deposit for their next booking, or change the date
create or replace function public.keep_deposit(p_booking uuid, p_by date) returns json
language plpgsql security definer set search_path to 'public' as $fn$
declare b public.game_bookings; k public.kept_deposits; amt numeric; who text; stamp text;
begin
  if not public.can_manage_money() then raise exception 'Only Keren, Joolz or a manager can choose what happens to a deposit.' using errcode = '42501'; end if;
  select * into b from public.game_bookings where id = p_booking for update;
  if b.id is null then raise exception 'This booking is no longer in the app.' using errcode = 'P0001'; end if;
  if b.status <> 'cancelled' then raise exception 'Cancel the booking first.' using errcode = 'P0001'; end if;
  amt := public._deposit_paid_on(b.deposit_paid, b.deposit_amount, b.total_amount);
  if amt <= 0 then raise exception 'There is no paid deposit on this booking.' using errcode = 'P0001'; end if;
  if b.client_id is null then raise exception 'This booking has no customer in Clients, so the app would not know whose next booking to use it on.' using errcode = 'P0001'; end if;
  if p_by is null or p_by < public.nz_today() then raise exception 'Choose a date from today on.' using errcode = 'P0001'; end if;
  if p_by > public.nz_today() + 731 then raise exception 'Choose a date in the next two years.' using errcode = 'P0001'; end if;
  who := coalesce((select name from public.staff where user_role_id = auth.uid() limit 1), (select name from public.user_roles where id = auth.uid()), 'staff');
  update public.kept_deposits set status = 'stopped', ended_at = now() where from_booking = b.id and status = 'lost'; -- changed their mind
  select * into k from public.kept_deposits where from_booking = b.id and status = 'waiting' for update;
  if k.id is not null and k.book_by = p_by then return row_to_json(k); end if;
  if k.id is null then
    insert into public.kept_deposits (client_id, from_booking, from_game, from_date, amount, book_by, kept_by)
      values (b.client_id, b.id, b.game_name, b.booking_date, amt, p_by, who) returning * into k;
  else
    update public.kept_deposits set book_by = p_by, amount = amt, client_id = b.client_id where id = k.id returning * into k;
  end if;
  stamp := ' (' || who || ', ' || to_char(now() at time zone 'Pacific/Auckland', 'FMDD Mon, FMHH12:MI am') || ')';
  update public.game_bookings set updated_at = now(), staff_notes = public._past_join_notes(staff_notes,
      jsonb_build_array('$' || to_char(amt, 'FM999990.00') || ' deposit kept for a new game, if booked by ' || to_char(p_by, 'Dy FMDD Mon YYYY') || stamp)::text) where id = b.id;
  return row_to_json(k);
end $fn$;

-- BtB keeps the deposit: the customer has lost it. Nothing moves; it is marked on the booking, with who and when
create or replace function public.deposit_lost(p_booking uuid) returns json
language plpgsql security definer set search_path to 'public' as $fn$
declare b public.game_bookings; k public.kept_deposits; amt numeric; who text;
begin
  if not public.can_manage_money() then raise exception 'Only Keren, Joolz or a manager can choose what happens to a deposit.' using errcode = '42501'; end if;
  select * into b from public.game_bookings where id = p_booking for update;
  if b.id is null then raise exception 'This booking is no longer in the app.' using errcode = 'P0001'; end if;
  if b.status <> 'cancelled' then raise exception 'Cancel the booking first.' using errcode = 'P0001'; end if;
  amt := public._deposit_paid_on(b.deposit_paid, b.deposit_amount, b.total_amount);
  if amt <= 0 then raise exception 'There is no paid deposit on this booking.' using errcode = 'P0001'; end if;
  select * into k from public.kept_deposits where from_booking = b.id and status = 'lost';
  if k.id is not null then return row_to_json(k); end if;
  update public.kept_deposits set status = 'stopped', ended_at = now() where from_booking = b.id and status = 'waiting';
  who := coalesce((select name from public.staff where user_role_id = auth.uid() limit 1), (select name from public.user_roles where id = auth.uid()), 'staff');
  insert into public.kept_deposits (client_id, from_booking, from_game, from_date, amount, status, kept_by)
    values (b.client_id, b.id, b.game_name, b.booking_date, amt, 'lost', who) returning * into k;
  update public.game_bookings set updated_at = now(), staff_notes = public._past_join_notes(staff_notes,
      jsonb_build_array('BtB keeps the $' || to_char(amt, 'FM999990.00') || ' deposit. The customer has lost it (' || who || ', ' || to_char(now() at time zone 'Pacific/Auckland', 'FMDD Mon, FMHH12:MI am') || ')')::text) where id = b.id;
  return row_to_json(k);
end $fn$;

-- back to not decided, from waiting or from lost
create or replace function public.stop_keeping_deposit(p_id uuid) returns json
language plpgsql security definer set search_path to 'public' as $fn$
declare k public.kept_deposits; who text; was text;
begin
  if not public.can_manage_money() then raise exception 'Only Keren, Joolz or a manager can choose what happens to a deposit.' using errcode = '42501'; end if;
  select status into was from public.kept_deposits where id = p_id for update;
  update public.kept_deposits set status = 'stopped', ended_at = now() where id = p_id and status in ('waiting', 'lost') returning * into k;
  if k.id is null then raise exception 'This deposit is not waiting any more. Close this and open it again.' using errcode = 'P0001'; end if;
  who := coalesce((select name from public.staff where user_role_id = auth.uid() limit 1), (select name from public.user_roles where id = auth.uid()), 'staff');
  update public.game_bookings set updated_at = now(), staff_notes = public._past_join_notes(staff_notes,
      jsonb_build_array('$' || to_char(k.amount, 'FM999990.00') || case when was = 'lost' then ' deposit no longer marked as lost (' else ' deposit no longer kept for a new game (' end || who || ', ' || to_char(now() at time zone 'Pacific/Auckland', 'FMDD Mon, FMHH12:MI am') || ')')::text) where id = k.from_booking;
  return row_to_json(k);
end $fn$;

-- Put a cancelled booking's deposit on a booking they already have. If that one has a deposit already, this goes in as a payment beside it.
create or replace function public.move_deposit(p_booking uuid, p_to uuid) returns json
language plpgsql security definer set search_path to 'public' as $fn$
declare b public.game_bookings; d public.game_bookings; k uuid; t jsonb; pays jsonb; amt numeric; who text;
begin
  if not public.can_manage_money() then raise exception 'Only Keren, Joolz or a manager can choose what happens to a deposit.' using errcode = '42501'; end if;
  perform 1 from public.game_bookings where id in (p_booking, p_to) order by id for update;
  select * into b from public.game_bookings where id = p_booking;
  select * into d from public.game_bookings where id = p_to;
  if b.id is null or d.id is null or b.id = d.id then raise exception 'One of these bookings is no longer in the app.' using errcode = 'P0001'; end if;
  if b.status <> 'cancelled' then raise exception 'Cancel the booking first.' using errcode = 'P0001'; end if;
  if d.status <> 'confirmed' then raise exception 'The other booking isn''t a confirmed booking any more.' using errcode = 'P0001'; end if;
  if not (coalesce(b.client_id = d.client_id, false) or coalesce(b.group_booking_id = d.group_booking_id, false)) then
    raise exception 'The other booking is for a different customer.' using errcode = 'P0001'; end if;
  amt := public._deposit_paid_on(b.deposit_paid, b.deposit_amount, b.total_amount);
  if amt <= 0 then raise exception 'There is no paid deposit on this booking.' using errcode = 'P0001'; end if;
  who := coalesce((select name from public.staff where user_role_id = auth.uid() limit 1), (select name from public.user_roles where id = auth.uid()), 'staff');
  update public.kept_deposits set status = 'stopped', ended_at = now() where from_booking = b.id and status = 'lost';
  select id into k from public.kept_deposits where from_booking = b.id and status = 'waiting' for update;
  if k is null then
    insert into public.kept_deposits (client_id, from_booking, from_game, from_date, amount, book_by, kept_by)
      values (b.client_id, b.id, b.game_name, b.booking_date, amt, public.nz_today(), who) returning id into k;
  end if;
  t := public._kept_deposit_take(k, d.id, d.game_name, d.booking_date);
  if t is null then raise exception 'This deposit has already been moved. Close this and open it again.' using errcode = 'P0001'; end if;
  if coalesce(d.deposit_paid, false) then
    pays := case jsonb_typeof(d.payments) when 'array' then d.payments when 'string' then (d.payments #>> '{}')::jsonb else '[]'::jsonb end;
    pays := pays || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('amount', (t->>'amount')::numeric, 'method', coalesce(t->>'method', 'unknown'),
              'at', coalesce(t->>'paid_at', to_char(b.created_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"')), 'ref', t->>'ref', 'by', t->>'by', 'moved', true)));
    update public.game_bookings set payments = to_jsonb(pays::text), updated_at = now(),
        staff_notes = public._past_join_notes(staff_notes, jsonb_build_array(t->>'note')::text) where id = d.id;
  else
    update public.game_bookings set deposit_paid = true, deposit_amount = (t->>'amount')::numeric, deposit_method = t->>'method', deposit_paid_at = (t->>'paid_at')::timestamptz,
        deposit_ref = t->>'ref', deposit_recorded_by = t->>'by', updated_at = now(),
        staff_notes = public._past_join_notes(staff_notes, jsonb_build_array(t->>'note')::text) where id = d.id;
  end if;
  return (select row_to_json(x) from public.kept_deposits x where x.id = k);
end $fn$;

-- For the end of the online booking page: did a kept deposit go on this booking? Only answers the page that made it (it holds the booking's private code).
create or replace function public.public_deposit_moved(p_booking uuid, p_token uuid) returns numeric
language sql stable security definer set search_path to 'public' as $fn$
  select g.deposit_amount from public.game_bookings g
   where g.id = p_booking and g.public_token = p_token and g.deposit_paid and g.created_at > (now() at time zone 'utc') - interval '1 day'
     and exists (select 1 from public.kept_deposits d where d.used_on = g.id and d.status = 'used')
$fn$;

-- a deposit that has moved to another booking still counts on the invoice it was first paid on
create or replace function public.invoice_collected(p_inv uuid) returns numeric
language sql stable security definer set search_path to 'public' as $function$
with inv_t as (
  select j.id, j.kind, j.status, j.created_at, j.booking_ids, j.lines, j.total
  from invoices j
  where j.status <> 'void'
    and j.booking_ids && (select booking_ids from invoices where id = p_inv)),
bk_t as (
  select b.id, b.deposit_paid, b.deposit_amount, b.payments
  from game_bookings b where b.id in (select unnest(booking_ids) from invoices where id = p_inv)),
money as (
  select b.id,
    (case when b.deposit_paid then coalesce(b.deposit_amount,0) else 0 end)
    + (select coalesce(sum(d.amount),0) from kept_deposits d where d.from_booking = b.id and d.status = 'used')
    + (select coalesce(sum((p->>'amount')::numeric),0)
         from jsonb_array_elements(case jsonb_typeof(b.payments) when 'array' then b.payments
                when 'string' then (b.payments #>> '{}')::jsonb else '[]'::jsonb end) p
        where not (p->>'method'='invoice' and coalesce(p->>'status','')='pending')) as amt
  from bk_t b),
lt as (
  select j.id inv_id, (case when j.kind='deposit' then 0 else 1 end) k1, j.created_at, (l->>'booking_id')::uuid bid,
         sum(coalesce((l->>'amount')::numeric,0)) amt
  from inv_t j cross join lateral jsonb_array_elements(case jsonb_typeof(j.lines) when 'array' then j.lines else '[]'::jsonb end) l
  where coalesce(l->>'booking_id','') <> ''
  group by 1,2,3,4)
select case
  when not exists (select 1 from lt where lt.inv_id = p_inv)
    then (select coalesce(sum(m.amt),0) from money m)
  else (select coalesce(sum(greatest(0, least(mine.amt,
          m.amt - coalesce((select sum(least(greatest(e.amt,0), m.amt)) from lt e
             where e.bid = mine.bid and e.inv_id <> p_inv
               and (e.k1, e.created_at, e.inv_id::text) < (mine.k1, mine.created_at, mine.inv_id::text)),0)))),0)
        from lt mine join money m on m.id = mine.bid
        where mine.inv_id = p_inv)
end
$function$;

create or replace function public.past_open_client_ids() returns setof uuid
language sql stable security definer set search_path to 'public' as $function$
  select c.id from public.clients c where c.created_at >= public.past_lock_since()
  union
  select b.client_id from public.game_bookings b where b.client_id is not null and b.booking_date >= public.past_lock_since()
  union
  select i.client_id from public.client_interactions i
   where i.client_id is not null and (i.created_at >= public.past_lock_since() or (i.to_do and not coalesce(i.to_do_done, false)))
  union -- 29 Dec 2026: a deposit is waiting for their next booking
  select d.client_id from public.kept_deposits d where d.client_id is not null and d.status = 'waiting' and d.book_by >= public.nz_today() $function$;

revoke all on function public._deposit_paid_on(boolean, numeric, numeric), public._kept_deposit_take(uuid, uuid, text, date), public.take_kept_deposit() from public, anon, authenticated;
revoke all on function public.keep_deposit(uuid, date), public.deposit_lost(uuid), public.stop_keeping_deposit(uuid), public.move_deposit(uuid, uuid), public.public_deposit_moved(uuid, uuid) from public, anon, authenticated;
grant execute on function public.keep_deposit(uuid, date), public.deposit_lost(uuid), public.stop_keeping_deposit(uuid), public.move_deposit(uuid, uuid) to authenticated;
grant execute on function public.public_deposit_moved(uuid, uuid) to anon, authenticated;
commit;
