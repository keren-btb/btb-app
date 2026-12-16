-- App test fix B6 (findings #52 and #53). APPLIED 16 Dec 2026 as migration request_accept_fixes, Keren's Option B.
-- #52 Before: when a game master accepts a booking request, the app adds a shift for them. If that booking is later
--     cancelled, abandoned, deleted, moved to another day or time, or given to someone else, the shift stays on the roster.
--     After (Keren's Option B, 16 Dec 2026): the shift stays, because a short-notice cancel may still need that person.
--     The app puts a note at the start of the shift's notes saying why ("Booking cancelled", "Booking moved",
--     "Booking given to someone else") and to check whether the shift is still needed. Nothing is deleted. If the
--     booking comes back exactly as it was, the note is taken off again. Only shifts the app added by accepting a
--     request, on today or a future day, are touched.
-- #53 Before: accepting a request checked the game master was free but not that the room was. If someone else booked
--     the same room for that time in the meantime, the request could still be accepted, double-booking the room.
--     After: accepting is refused with "That room is already booked at that time" (cafe: "The cafe is full at that time").
-- Nothing in today's data changes: no shift has been added by accepting a request yet.

alter table public.assigned_shifts add column if not exists from_booking_id uuid;

create or replace function public.respond_booking_request(p_booking uuid, p_accept boolean, p_staff uuid DEFAULT NULL::uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  me uuid; who uuid; b record; len int; buf int; s_min int; e_min int; service_key text; cat text; cafe_max int;
begin
  select id into me from public.staff where user_role_id = auth.uid();
  if me is null then return 'not_staff'; end if;
  who := coalesce(p_staff, me);
  if who <> me and not public.is_owner() then return 'not_allowed'; end if;

  select * into b from public.game_bookings where id = p_booking for update;
  if not found then return 'not_found'; end if;
  if b.status <> 'requested' then return 'already_done'; end if;

  if not p_accept then
    insert into public.booking_request_offers (booking_id, staff_id, response, responded_at)
      values (p_booking, who, 'declined', now())
      on conflict (booking_id, staff_id) do update set response = 'declined', responded_at = now();
    return 'declined';
  end if;

  perform pg_advisory_xact_lock(hashtext('btb-booking-' || b.booking_date::text));

  select coalesce(duration, 60), coalesce(buffer_minutes, 30), coalesce(category, '') into len, buf, cat from public.games where id = b.game_id;
  len := coalesce(len, 60); buf := coalesce(buf, 30); cat := coalesce(cat, '');
  s_min := extract(hour from b.slot_time)::int * 60 + extract(minute from b.slot_time)::int;
  e_min := s_min + len;

  -- #53: is the room (or cafe) still free?
  if coalesce(b.play_location, '') <> 'hire' and b.slot_time is not null then
    if cat = 'cafe' then
      begin
        select coalesce(nullif((case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end) ->> 'cafeMaxTables', '')::int, 5)
          into cafe_max from public.settings where key = 'btb_booking_config';
      exception when others then cafe_max := 5; end;
      cafe_max := greatest(coalesce(cafe_max, 5), 1);
      if (select count(*) from public.game_bookings o
          where o.booking_date = b.booking_date and o.game_id = b.game_id and o.id <> b.id
            and o.status in ('confirmed','completed')
            and (extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int) < e_min
            and (extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int) + len > s_min) >= cafe_max then
        return 'The cafe is full at that time';
      end if;
    elsif exists (
      select 1 from public.game_bookings o
      left join public.games og on og.id = o.game_id
      where o.booking_date = b.booking_date and o.game_id = b.game_id and o.id <> b.id
        and o.status in ('confirmed','completed')
        and (
          (extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int) = s_min
          or (case when o.play_location = 'hire'
                then least(coalesce(extract(hour from o.dropoff_time)::int * 60 + extract(minute from o.dropoff_time)::int, 100000),
                           extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int)
                else extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int end) < e_min + buf
             and (case when o.play_location = 'hire'
                then coalesce(extract(hour from o.pickup_time)::int * 60 + extract(minute from o.pickup_time)::int,
                              extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int
                                + greatest(coalesce(round(og.hire_period_hours * 60)::int, 0), coalesce(og.duration, 60)))
                     + coalesce(og.buffer_minutes, 30)
                else extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int
                     + coalesce(og.duration, 60) + coalesce(og.buffer_minutes, 30) end) > s_min
        )
    ) then
      return 'That room is already booked at that time';
    end if;
  end if;

  if exists (
    select 1 from public.game_bookings o
    left join public.games og on og.id = o.game_id
    where o.booking_date = b.booking_date and o.id <> b.id
      and o.status in ('confirmed','requested','completed')
      and coalesce(o.assigned_staff_ids, '') like '%"' || who::text || '"%'
      and (case when o.play_location = 'hire' and o.dropoff_time is not null
                then extract(hour from o.dropoff_time)::int * 60 + extract(minute from o.dropoff_time)::int
                else extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int end) < e_min
      and (case when o.play_location = 'hire' and o.pickup_time is not null
                then extract(hour from o.pickup_time)::int * 60 + extract(minute from o.pickup_time)::int
                else extract(hour from o.slot_time)::int * 60 + extract(minute from o.slot_time)::int + coalesce(og.duration, 60) end) > s_min
  ) then
    return 'They are already running another game at that time';
  end if;

  if not exists (select 1 from public.staff o_owner where o_owner.id = who and o_owner.is_owner)
  and not exists (
    select 1 from public.assigned_shifts sh
    where sh.staff_id = who and sh.shift_date = b.booking_date and sh.status <> 'open'
      and sh.custom_start_time <= b.slot_time
      and sh.custom_end_time >= b.slot_time + make_interval(mins => len)
  ) then
    insert into public.assigned_shifts (shift_date, custom_start_time, custom_end_time, staff_id, status, assigned_at, shift_type, is_standby, notes, created_by, from_booking_id)
      values (b.booking_date, b.slot_time, least(b.slot_time + make_interval(mins => len + buf), time '23:59'), who, 'assigned', now(), 'custom', false,
              'Accepted request: ' || coalesce(b.game_name, 'game'), 'Booking request', b.id);
  end if;

  update public.game_bookings set status = 'confirmed', assigned_staff_ids = json_build_array(who)::text, updated_at = now()
    where id = p_booking;
  insert into public.booking_request_offers (booking_id, staff_id, response, responded_at)
    values (p_booking, who, 'accepted', now())
    on conflict (booking_id, staff_id) do update set response = 'accepted', responded_at = now();
  update public.booking_request_offers set response = 'taken_by_other', responded_at = now()
    where booking_id = p_booking and staff_id <> who and response is null;

  select decrypted_secret into service_key from vault.decrypted_secrets where name = 'service_role_key';
  perform net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/btb-booking-confirmation',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || service_key),
    body := jsonb_build_object('booking_id', p_booking));
  return 'accepted';
end $function$;

-- #52: when the booking no longer needs the shift that accepting added, note it on the shift (Option B, nothing deleted)
create or replace function public.trg_request_shift_cleanup()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare sh record; why text; tag constant text := ': please check whether this shift is still needed. ';
begin
  begin
    for sh in select a.id, a.staff_id, a.notes from public.assigned_shifts a
              where a.from_booking_id = old.id and a.created_by = 'Booking request'
                and a.shift_date >= (now() at time zone 'Pacific/Auckland')::date loop
      why := case
        when tg_op = 'DELETE' then 'Booking deleted'
        when new.status not in ('confirmed','completed') then 'Booking ' || coalesce(nullif(new.status, ''), 'cancelled')
        when new.booking_date is distinct from old.booking_date or new.slot_time is distinct from old.slot_time then 'Booking moved'
        when coalesce(new.assigned_staff_ids, '') not like '%"' || sh.staff_id::text || '"%' then 'Booking given to someone else'
        else null end;
      -- take off any earlier note of ours first
      sh.notes := regexp_replace(coalesce(sh.notes, ''), '^Booking [a-z_ ]+' || replace(tag, '.', '\.'), '');
      update public.assigned_shifts set notes = case when why is null then nullif(sh.notes, '') else why || tag || sh.notes end
        where id = sh.id and notes is distinct from case when why is null then nullif(sh.notes, '') else why || tag || sh.notes end;
    end loop;
  exception when others then
    raise warning 'request shift note not updated: %', sqlerrm;
  end;
  return null;
end $function$;
revoke all on function public.trg_request_shift_cleanup() from public, anon, authenticated;

drop trigger if exists trg_request_shift_cleanup on public.game_bookings;
create trigger trg_request_shift_cleanup
  after delete or update of status, booking_date, slot_time, assigned_staff_ids on public.game_bookings
  for each row execute function public.trg_request_shift_cleanup();
