-- App test fix B4 (finding #19). APPLIED 15 Dec 2026 on Keren's yes (migration client_match_phone).
-- Before: when a customer booked (or asked for a voucher) online with a new email but a phone number already on
-- file (a shared family or work phone), the booking went onto the other person's client record, and the
-- confirmation email went to that other person.
-- After: a phone number only matches a client when the customer gave no email, or that client has no email on
-- file. A different email means a new client. Same email still always matches.
-- Trade-off: the same person using a new email address now gets a second client record (staff can merge).
-- Tested 15 Dec 2026 with made-up rows: only the "same phone, different email" case changes.

create or replace function public.public_get_client_id(p_first_name text, p_last_name text, p_email text, p_phone text, p_source text default 'online'::text)
 returns uuid
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare cid uuid; recent int;
  e text := nullif(lower(btrim(coalesce(p_email, ''))), '');
  ph text := nullif(btrim(coalesce(p_phone, '')), '');
begin
  if e is null and ph is null then
    raise exception 'An email or phone number is needed' using errcode = 'P0001';
  end if;
  select id into cid from clients
    where (e is not null and lower(email) = e)
       or (ph is not null and phone = ph
           and (e is null or nullif(btrim(coalesce(email, '')), '') is null))
    order by (e is not null and lower(email) = e) desc, created_at limit 1;
  if cid is not null then return cid; end if;
  select count(*) into recent from clients
    where source in ('online', 'wishlist', 'voucher', 'waitlist', 'fillout') and created_at > now()::timestamp - interval '1 hour';
  if recent >= 60 then
    raise exception 'RATE_LIMIT: please try again shortly or call us' using errcode = 'P0001';
  end if;
  insert into clients (first_name, last_name, email, phone, source)
    values (left(coalesce(p_first_name, ''), 80), left(p_last_name, 80), left(e, 200), left(ph, 40),
            left(coalesce(p_source, 'online'), 30))
    returning id into cid;
  return cid;
end $function$;
