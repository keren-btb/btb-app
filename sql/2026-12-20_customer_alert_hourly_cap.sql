-- App test fix B10 (finding #48). APPLIED 20 Dec 2026 as migration customer_alert_hourly_cap, on Keren's yes (cap 10).
-- Before: every customer message from the website (enquiry, group request, voucher request, wishlist, waitlist,
--   email reply) sends the owners a phone notification, and most also an email. The public forms limit each
--   customer to 10 an hour, but someone could make new customers and send hundreds an hour, filling the inbox.
-- After: once more than 10 customer messages have come in within the last hour (the busiest hour in the last
--   90 days had 4), the app stops sending alerts for the rest of that hour. Every message is still saved on the
--   customer's page as a to-do, as now. Alerts start again by themselves as the hour moves on.

create or replace function public.trigger_customer_alert()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare service_key text; recent int;
begin
  -- customers' messages only: inbound, and not typed in by a logged-in staff member
  if new.direction is distinct from 'inbound' or coalesce(auth.role(), '') = 'authenticated' then
    return new;
  end if;
  -- B10: no more than 10 alerts an hour (Keren picked 10, 20 Dec) (the message itself is still saved)
  select count(*) into recent from public.client_interactions
    where direction = 'inbound' and created_at > now()::timestamp - interval '1 hour';
  if recent > 10 then
    return new;
  end if;
  begin
    select decrypted_secret into service_key from vault.decrypted_secrets where name = 'service_role_key';
    perform net.http_post(
      url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/customer-alert',
      headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || service_key),
      body := jsonb_build_object('interaction_id', new.id));
  exception when others then
    null;
  end;
  return new;
end $function$;
