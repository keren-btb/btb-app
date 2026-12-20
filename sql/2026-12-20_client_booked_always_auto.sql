-- APPLIED 20 Dec 2026 as migration client_booked_always_auto (Keren picked Option A). 30 tags removed, 3 upcoming customers keep Booked.
-- 2026-12-20  Full app test #54 (Keren's Option A): "Booked" customer tag is always kept right by the app.
-- Before: refresh_client_auto_statuses only took off tags it had added itself, so 30 customers ticked
-- "Booked" by hand (or before the auto tags existed) kept it after their games had been played.
-- Now: "Booked" comes off whenever the customer has no upcoming confirmed game, however it was added.
-- One-time: takes "Booked" off the customers who have no upcoming confirmed game (30 on 20 Dec).
-- Only the "Booked" tag changes. Other tags, bookings and payments are not touched. The activity log records each change.

create or replace function public.refresh_client_auto_statuses(p_client uuid)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare cur text[]; old_auto text[]; new_auto text[]; nxt text[]; keep_auto text[];
begin
  if p_client is null then return; end if;
  select statuses, auto_statuses into cur, old_auto from public.clients where id = p_client;
  if not found then return; end if;
  new_auto := public.client_auto_status_ids(p_client);
  -- 20 Dec 2026: 'booked' is always the app's to manage, even when it was ticked by hand.
  nxt := array(select s from unnest(cur) s
                where not ((s = any(old_auto) or s = 'booked') and not s = any(new_auto)));
  keep_auto := array(select s from unnest(new_auto) s where s = any(old_auto) or s = 'booked' or not s = any(nxt));
  nxt := public.sort_client_status_ids(nxt || new_auto);
  update public.clients set statuses = nxt, auto_statuses = keep_auto
   where id = p_client and (statuses is distinct from nxt or auto_statuses is distinct from keep_auto);
end $function$;

-- One-time clean-up: only the 'booked' tag, only where the app says there is no upcoming confirmed game.
update public.clients c
   set statuses = array_remove(c.statuses, 'booked'),
       auto_statuses = array_remove(c.auto_statuses, 'booked')
 where 'booked' = any(c.statuses)
   and not ('booked' = any(public.client_auto_status_ids(c.id)));
