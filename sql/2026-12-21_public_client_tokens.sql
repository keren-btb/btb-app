-- 2026-12-21_public_client_tokens.sql
-- Keren's Option B (app review, security item 4/5, 21 Dec 2026): the public booking pages never get a customer's
-- record number (client id) any more.
--   public_get_client_id() still finds or adds the customer from the details typed, but now hands back a one-time
--   token (good for 30 minutes), not the customer's id. The booking page sends that token where it used to send the id.
--   A booking saved with the public key: the database swaps the token for the real customer id
--   (before_a_public_client_token, runs before the other booking checks). A client id that isn't a fresh token is refused.
--   public_log_client_contact() takes the token too, and adds "🌐 Sent from the website form" at the end of the message.
-- The booking pages need no change: they pass on whatever public_get_client_id gives them.
-- Staff pages, edge functions and server jobs are not affected.

create table if not exists public.public_client_tokens (
  token uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.public_client_tokens enable row level security;
-- no policies: nobody reads or writes this table directly; only the functions below use it
revoke all on public.public_client_tokens from anon, authenticated;

-- token -> client id, only while fresh (30 minutes)
create or replace function public.public_client_from_token(p_token uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select client_id from public.public_client_tokens
   where token = p_token and created_at > now() - interval '30 minutes'
$$;
revoke all on function public.public_client_from_token(uuid) from public, anon, authenticated;

create or replace function public.public_get_client_id(p_first_name text, p_last_name text, p_email text, p_phone text, p_source text default 'online')
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid; recent int; tok uuid;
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
  if cid is null then
    select count(*) into recent from clients
      where source in ('online', 'wishlist', 'voucher', 'waitlist', 'fillout') and created_at > now()::timestamp - interval '1 hour';
    if recent >= 60 then
      raise exception 'RATE_LIMIT: please try again shortly or call us' using errcode = 'P0001';
    end if;
    insert into clients (first_name, last_name, email, phone, source)
      values (left(coalesce(p_first_name, ''), 80), left(p_last_name, 80), left(e, 200), left(ph, 40),
              left(coalesce(p_source, 'online'), 30))
      returning id into cid;
  end if;
  -- tidy tokens older than a day (they stop working after 30 minutes anyway)
  delete from public.public_client_tokens where created_at < now() - interval '1 day';
  insert into public.public_client_tokens (client_id) values (cid) returning token into tok;
  return tok;
end $$;

-- Bookings saved with the public key: swap the token for the customer id; refuse anything else
create or replace function public.swap_public_client_token()
returns trigger language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if coalesce(auth.role(), '') <> 'anon' or new.client_id is null then return new; end if;
  cid := public.public_client_from_token(new.client_id);
  if cid is null then
    raise exception 'Please refresh the page and try again, or call us on 022 053 7365.' using errcode = 'P0001';
  end if;
  new.client_id := cid;
  return new;
end $$;
drop trigger if exists before_a_public_client_token on public.game_bookings;
create trigger before_a_public_client_token before insert on public.game_bookings
  for each row execute function public.swap_public_client_token();

-- Website messages: token from the public pages (staff logins and server jobs with the service key may still pass a
-- real id, as before); a line at the end says it was sent from the website form (at the end so previews still start
-- with the message's own headline).
create or replace function public.public_log_client_contact(p_client_id uuid, p_summary text)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid; recent int; cid uuid;
begin
  cid := public.public_client_from_token(p_client_id);
  if cid is null and (coalesce(auth.role(), '') = 'service_role' or (coalesce(auth.role(), '') <> 'anon' and public.is_staff())) then
    cid := p_client_id;
  end if;
  if cid is null then
    raise exception 'Please refresh the page and try again, or call us on 022 053 7365.' using errcode = 'P0001';
  end if;
  select count(*) into recent from client_interactions
    where client_id = cid and direction = 'inbound' and type = 'other'
      and created_at > now()::timestamp - interval '1 hour';
  if recent >= 10 then
    raise exception 'RATE_LIMIT: please try again later or call us' using errcode = 'P0001';
  end if;
  insert into client_interactions (client_id, type, direction, content, to_do, to_do_done)
    values (cid, 'other', 'inbound', left(p_summary, 4000) || chr(10) || '🌐 Sent from the website form', true, false)
    returning id into new_id;
  return new_id;
end $$;
