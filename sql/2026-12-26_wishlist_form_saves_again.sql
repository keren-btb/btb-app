-- 26 Dec 2026 (Keren: "Yes, put both live"). Applied. The game wishlist form saves again: public_get_client_id() hands back
-- a one-time code since 21 Dec, so the code is turned into the customer's record number before the request is saved.
create or replace function public.public_submit_wishlist(p_first_name text, p_last_name text, p_email text, p_phone text, p_game_name text, p_max_price numeric, p_notes text)
 returns uuid language plpgsql security definer set search_path to 'public' as $function$
declare
  tok uuid;
  found_client_id uuid;
  new_wishlist_id uuid;
  summary text;
  recent int;
  g text := left(btrim(coalesce(p_game_name, '')), 200);
  n text := nullif(left(btrim(coalesce(p_notes, '')), 2000), '');
  mp numeric := case when p_max_price is null or p_max_price < 0 or p_max_price > 100000 then null else round(p_max_price, 2) end;
begin
  if g = '' then
    raise exception 'Please tell us which game you''re after' using errcode = 'P0001';
  end if;
  select count(*) into recent from game_wishlist where created_at > now() - interval '1 hour';
  if recent >= 30 then
    raise exception 'RATE_LIMIT: please try again shortly or call us' using errcode = 'P0001';
  end if;

  tok := public.public_get_client_id(p_first_name, p_last_name, p_email, p_phone, 'wishlist');
  found_client_id := public.public_client_from_token(tok);

  insert into game_wishlist (client_id, game_name, max_price, notes)
  values (found_client_id, g, mp, n)
  returning id into new_wishlist_id;

  summary := concat_ws(E'\n',
    '🎲 Game wishlist — ' || g,
    'Name: ' || nullif(trim(concat_ws(' ', left(p_first_name, 80), left(p_last_name, 80))), ''),
    'Phone: ' || nullif(trim(left(p_phone, 40)), ''),
    'Email: ' || nullif(trim(left(p_email, 200)), ''),
    'Game: ' || g,
    'Most they''d pay: ' || coalesce('$' || mp::text, 'Flexible'),
    'Notes: ' || n);
  begin
    perform public.public_log_client_contact(tok, left(summary, 4000));
  exception when others then
    raise warning 'wishlist % saved but its message was not logged: %', new_wishlist_id, sqlerrm;
  end;

  return new_wishlist_id;
end $function$;
