-- Security review fix D (Keren's yes, 14 Dec 2026).
-- 1. public_find_client_id (look up whether an email or phone belongs to a customer) and
--    public_create_client (make a customer record, no limits) could be run by anyone on the internet.
--    No page uses them; only public_submit_wishlist did, from inside the database. They are now
--    closed to the public and to logins. The database itself can still use them.
-- 2. The game wishlist form (public_submit_wishlist) now finds or adds the customer through
--    public_get_client_id, the same function the booking page uses, which has spam limits
--    (60 new customers an hour) and length limits. The wishlist itself takes at most 30 entries
--    an hour, and long text is cut to a sensible length. Nothing changes for a real customer.

revoke execute on function public.public_find_client_id(text, text) from public, anon, authenticated;
revoke execute on function public.public_create_client(text, text, text, text, text) from public, anon, authenticated;

create or replace function public.public_submit_wishlist(p_first_name text, p_last_name text, p_email text, p_phone text, p_game_name text, p_max_price numeric, p_notes text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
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

  found_client_id := public.public_get_client_id(p_first_name, p_last_name, p_email, p_phone, 'wishlist');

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
    perform public.public_log_client_contact(found_client_id, left(summary, 4000));
  exception when others then null; -- the wishlist itself is saved either way
  end;

  return new_wishlist_id;
end $$;
