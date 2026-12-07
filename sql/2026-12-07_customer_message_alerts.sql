-- 2026-12-07 (applied to Supabase): owners are told straight away when a customer sends something in
-- (website forms, invoice requests, customers' email replies) — calls the customer-alert edge function.
-- Staff-typed notes/calls (logged-in users) never trigger it.
create or replace function public.trigger_customer_alert()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare service_key text;
begin
  if new.direction is distinct from 'inbound' or coalesce(auth.role(), '') = 'authenticated' then
    return new;
  end if;
  begin
    select decrypted_secret into service_key from vault.decrypted_secrets where name = 'service_role_key';
    perform net.http_post(
      url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/customer-alert',
      headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || service_key),
      body := jsonb_build_object('interaction_id', new.id));
  exception when others then
    null; -- never stop a customer's message being saved because the alert couldn't be sent
  end;
  return new;
end $$;

drop trigger if exists on_customer_message_alert on public.client_interactions;
create trigger on_customer_message_alert after insert on public.client_interactions
  for each row execute function public.trigger_customer_alert();

-- Game wishlist form: also put the request (everything the customer typed) on the client record
create or replace function public.public_submit_wishlist(p_first_name text, p_last_name text, p_email text, p_phone text, p_game_name text, p_max_price numeric, p_notes text)
returns uuid language plpgsql security definer set search_path to 'public' as $function$
declare
  found_client_id uuid;
  new_wishlist_id uuid;
  summary text;
begin
  select public_find_client_id(p_email, p_phone) into found_client_id;
  if found_client_id is null then
    select public_create_client(p_first_name, p_last_name, p_email, p_phone, 'wishlist') into found_client_id;
  end if;
  insert into game_wishlist (client_id, game_name, max_price, notes)
  values (found_client_id, p_game_name, p_max_price, p_notes)
  returning id into new_wishlist_id;
  summary := concat_ws(E'\n',
    '🎲 Game wishlist — ' || left(coalesce(p_game_name, ''), 200),
    'Name: ' || nullif(trim(concat_ws(' ', p_first_name, p_last_name)), ''),
    'Phone: ' || nullif(trim(p_phone), ''),
    'Email: ' || nullif(trim(p_email), ''),
    'Game: ' || nullif(trim(p_game_name), ''),
    'Most they''d pay: ' || coalesce('$' || p_max_price::text, 'Flexible'),
    'Notes: ' || nullif(trim(p_notes), ''));
  begin
    perform public.public_log_client_contact(found_client_id, left(summary, 4000));
  exception when others then null;
  end;
  return new_wishlist_id;
end;
$function$;
