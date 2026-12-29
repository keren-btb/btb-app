-- 29 Dec 2026. Keren: "I maybe need to have a couple of email addresses for people. Because there's a few clients like that."
-- A second email box on each client (clients.email2). Whichever address someone writes or books from, they land on the same client.
-- Adds 1 column, 2 functions and 1 trigger, and updates 7 functions. No saved client is changed by this file.
-- Pages that don't know about email2 keep working, so this can go in before they are pulled.
-- Undo: 2026-12-29_second_email_undo.sql

alter table public.clients add column if not exists email2 text;
comment on column public.clients.email2 is 'Second email address (29 Dec 2026). Emails the app sends by itself go to email, the first one.';

-- spaces come out of the second address too
create or replace trigger a_clean_email before insert or update of email, email2 on public.clients
  for each row execute function public.clean_email_columns('email', 'email2');

-- Keeps the two boxes tidy, whichever page saves them. Runs after a_clean_email.
--   first box empty: the second address moves up, so there is always a first one to send to
--   same address in both: one goes. If the second was just made the first, the old first one swaps into its place.
create or replace function public.clients_two_emails() returns trigger
language plpgsql set search_path to 'public' as $fn$
begin
  new.email2 := nullif(btrim(coalesce(new.email2, '')), '');
  if new.email2 is null then return new; end if;
  if nullif(btrim(coalesce(new.email, '')), '') is null then
    new.email := new.email2; new.email2 := null;
  elsif lower(btrim(new.email)) = lower(new.email2) then
    if tg_op = 'UPDATE' and old.email2 is not distinct from new.email2 and lower(btrim(old.email)) <> lower(btrim(new.email))
       and old.email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then new.email2 := btrim(old.email);
    else new.email2 := null; end if;
  end if;
  return new;
end $fn$;
revoke all on function public.clients_two_emails() from public, anon, authenticated;
create or replace trigger b_two_emails before insert or update of email, email2 on public.clients
  for each row execute function public.clients_two_emails();

-- For incoming email (btb-inbound-email): the client an address belongs to. First addresses win over second ones, then
-- whoever we were last in touch with.
create or replace function public.find_client_by_email(p_email text) returns uuid
language sql stable security definer set search_path to 'public' as $fn$
  select c.id from public.clients c, (select nullif(lower(btrim(public.clean_email(p_email))), '') e) x
   where x.e in (lower(btrim(c.email)), lower(btrim(c.email2)))
   order by (lower(btrim(c.email)) = x.e) desc nulls last,
            (select max(i.created_at) from public.client_interactions i where i.client_id = c.id) desc nulls last, c.created_at
   limit 1
$fn$;
revoke all on function public.find_client_by_email(text) from public, anon, authenticated;
grant execute on function public.find_client_by_email(text) to service_role;

create or replace function public.public_find_client_id(p_email text, p_phone text) returns uuid
language sql security definer set search_path to 'public' as $function$
  select id from clients
  where (p_email is not null and public.clean_email(p_email) in (email, email2))
     or (p_phone is not null and phone = p_phone)
  order by (p_email is not null and email = public.clean_email(p_email)) desc nulls last
  limit 1;
$function$;

-- Customers who may be in twice: any of one record's addresses being any of the other's
create or replace function public._client_pairs()
 returns table(a uuid, b uuid, same_email boolean, same_phone boolean, same_name boolean)
 language sql stable security definer set search_path to 'public' as $function$
  with c as (
    select id, created_at,
           array_remove(array[nullif(lower(btrim(email)), ''), nullif(lower(btrim(email2)), '')], null) e,
           case when length(public.past_phone(phone)) >= 7 then public.past_phone(phone) end p,
           case when btrim(coalesce(first_name,'')) <> '' and btrim(coalesce(last_name,'')) <> ''
                then lower(regexp_replace(btrim(first_name) || ' ' || btrim(last_name), '\s+', ' ', 'g')) end n
      from public.clients),
  ce as (select c.id, m.e from c, unnest(c.e) m(e)),
  hit as (
    select x.id xi, y.id yi from ce x join ce y on x.e = y.e and x.id < y.id
    union select x.id, y.id from c x join c y on x.p = y.p and x.id < y.id
    union select x.id, y.id from c x join c y on x.n = y.n and x.id < y.id)
  select h.xi, h.yi, x.e && y.e, coalesce(x.p = y.p, false), coalesce(x.n = y.n, false)
    from hit h join c x on x.id = h.xi join c y on y.id = h.yi
   where not exists (select 1 from public.client_not_same s where s.a = h.xi and s.b = h.yi)
$function$;

-- The other five are long and only a line or two in each changes, so those lines are swapped inside the live functions.
-- If a line isn't exactly as expected, this stops and nothing in the file is kept.
create or replace function pg_temp.swap(f regprocedure, o text, n text) returns void language plpgsql as $s$
declare d text := pg_get_functiondef(f);
begin
  if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception '% is not as expected: %', f, o; end if;
  execute replace(d, o, n);
end $s$;

-- the record shown in "may be in twice"
select pg_temp.swap('public._client_card(uuid)', $o$'email', c.email, 'phone'$o$, $n$'email', c.email, 'email2', c.email2, 'phone'$n$);

-- website forms. A customer who types their second address gets their confirmation there: it becomes the first one, and the other is kept second.
select pg_temp.swap('public.public_get_client_id(text,text,text,text,text)', $o$    where (e is not null and lower(email) = e)
       or$o$, $n$    where (e is not null and e in (lower(email), lower(email2)))
       or$n$);
select pg_temp.swap('public.public_get_client_id(text,text,text,text,text)', $o$order by (e is not null and lower(email) = e) desc, created_at limit 1;$o$,
  $n$order by (e is not null and lower(email) = e) desc nulls last, (e is not null and lower(email2) = e) desc nulls last, created_at limit 1;
  update clients set email = e where id = cid and lower(email2) = e;$n$);

-- staff bookings, vouchers and new clients
select pg_temp.swap('public.staff_find_client_id(text,text)', $o$     where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
       and public.my_client(c.id, c.created_by_staff)
     order by c.created_at limit 1;$o$, $n$     where case when e is not null then e in (lower(btrim(c.email)), lower(btrim(c.email2))) else public.past_phone(c.phone) = ph end
       and public.my_client(c.id, c.created_by_staff)
     order by (e is not null and lower(btrim(c.email)) = e) desc nulls last, c.created_at limit 1;$n$);
select pg_temp.swap('public.staff_find_client_id(text,text)', $o$   where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
   order by (c.id in (select public.past_open_client_ids())) desc, c.created_at limit 1;$o$, $n$   where case when e is not null then e in (lower(btrim(c.email)), lower(btrim(c.email2))) else public.past_phone(c.phone) = ph end
   order by (e is not null and lower(btrim(c.email)) = e) desc nulls last, (c.id in (select public.past_open_client_ids())) desc, c.created_at limit 1;$n$);

-- Merging: the address picked is the first one, the other goes in the second box, and only a third or fourth goes in the notes
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$mid uuid; who text;$o$, $n$mid uuid; who text; mail text[]; m text;$n$);
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$if f in ('email','phone','company') and other is not null$o$, $n$if f in ('phone','company') and other is not null$n$);
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$  -- the name that wasn't kept
$o$, $n$  -- both records' addresses, the one picked first
  mail := '{}';
  foreach m in array array[k.email, before->>'email', g.email, before->>'email2', g.email2] loop
    m := btrim(coalesce(m, ''));
    if m <> '' and not exists (select 1 from unnest(mail) z where lower(z) = lower(m)) then mail := mail || m; end if;
  end loop;
  k.email := mail[1]; k.email2 := mail[2];
  foreach m in array coalesce(mail[3:], '{}') loop extra := extra || ('email ' || m); end loop;
  -- the name that wasn't kept
$n$);
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$email = k.email, phone = k.phone$o$, $n$email = k.email, email2 = k.email2, phone = k.phone$n$);
select pg_temp.swap('public.undo_client_merge(uuid)', $o$array['first_name','last_name','email','phone'$o$, $n$array['first_name','last_name','email','email2','phone'$n$);
select pg_temp.swap('public.undo_client_merge(uuid)', $o$email = c.email, phone = c.phone$o$, $n$email = c.email, email2 = c.email2, phone = c.phone$n$);

notify pgrst, 'reload schema';
