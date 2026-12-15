-- App test fix B3 (finding #50). APPLIED 15 Dec 2026 on Keren's yes (migration booking_slots_skip_abandoned).
-- Before: Gamemaster Own logins saw unfinished (abandoned) online bookings on My Week as "Booked", because the booking
-- times list (staff_booking_slots) only left out cancelled ones. Same problem as Keren's roster fix of 14 Dec.
-- After: the list leaves out abandoned bookings too. Every other page that uses this list already skips them,
-- so nothing else changes. Checked 15 Dec 2026: 1 abandoned booking in the last week would drop off My Week.

create or replace function public.staff_booking_slots(p_from date, p_to date)
 returns table(id uuid, game_id text, game_name text, booking_date date, slot_time time without time zone, status text, assigned_staff_ids text, players_booked integer, play_location text, gm_attends boolean, dropoff_method text, dropoff_time time without time zone, pickup_method text, pickup_time time without time zone, group_booking_id uuid, source text, done boolean)
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select b.id, b.game_id, b.game_name, b.booking_date, b.slot_time, b.status, b.assigned_staff_ids,
         b.players_booked, b.play_location, b.gm_attends, b.dropoff_method, b.dropoff_time,
         b.pickup_method, b.pickup_time, b.group_booking_id, b.source, b.done
  from public.game_bookings b
  where public.current_user_role() is not null
    and b.booking_date between p_from and least(p_to, p_from + 400)
    and b.status not in ('cancelled', 'abandoned')
  order by b.booking_date, b.slot_time
$function$;
