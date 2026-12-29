-- Undo for 2026-12-29_second_email.sql: the app goes back to looking at the first address only.
-- The email2 column and the addresses in it are kept (nothing is deleted), so pages that show it keep working.
-- Put btb-inbound-email back to its version before 29 Dec 2026 as well, or leave it: without find_client_by_email it
-- looks at the first address by itself.
create or replace function pg_temp.swap(f regprocedure, o text, n text) returns void language plpgsql as $s$
declare d text := pg_get_functiondef(f);
begin
  if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception '% is not as expected: %', f, o; end if;
  execute replace(d, o, n);
end $s$;

select pg_temp.swap('public.undo_client_merge(uuid)', $o$email = c.email, email2 = c.email2, phone = c.phone$o$, $n$email = c.email, phone = c.phone$n$);
select pg_temp.swap('public.undo_client_merge(uuid)', $o$array['first_name','last_name','email','email2','phone'$o$, $n$array['first_name','last_name','email','phone'$n$);
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$email = k.email, email2 = k.email2, phone = k.phone$o$, $n$email = k.email, phone = k.phone$n$);
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$  -- both records' addresses, the one picked first
  mail := '{}';
  foreach m in array array[k.email, before->>'email', g.email, before->>'email2', g.email2] loop
    m := btrim(coalesce(m, ''));
    if m <> '' and not exists (select 1 from unnest(mail) z where lower(z) = lower(m)) then mail := mail || m; end if;
  end loop;
  k.email := mail[1]; k.email2 := mail[2];
  foreach m in array coalesce(mail[3:], '{}') loop extra := extra || ('email ' || m); end loop;
  -- the name that wasn't kept
$o$, $n$  -- the name that wasn't kept
$n$);
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$if f in ('phone','company') and other is not null$o$, $n$if f in ('email','phone','company') and other is not null$n$);
select pg_temp.swap('public.merge_clients(uuid,uuid,text[])', $o$mid uuid; who text; mail text[]; m text;$o$, $n$mid uuid; who text;$n$);
select pg_temp.swap('public.staff_find_client_id(text,text)', $o$   where case when e is not null then e in (lower(btrim(c.email)), lower(btrim(c.email2))) else public.past_phone(c.phone) = ph end
   order by (e is not null and lower(btrim(c.email)) = e) desc nulls last, (c.id in (select public.past_open_client_ids())) desc, c.created_at limit 1;$o$, $n$   where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
   order by (c.id in (select public.past_open_client_ids())) desc, c.created_at limit 1;$n$);
select pg_temp.swap('public.staff_find_client_id(text,text)', $o$     where case when e is not null then e in (lower(btrim(c.email)), lower(btrim(c.email2))) else public.past_phone(c.phone) = ph end
       and public.my_client(c.id, c.created_by_staff)
     order by (e is not null and lower(btrim(c.email)) = e) desc nulls last, c.created_at limit 1;$o$, $n$     where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
       and public.my_client(c.id, c.created_by_staff)
     order by c.created_at limit 1;$n$);
select pg_temp.swap('public.public_get_client_id(text,text,text,text,text)', $o$order by (e is not null and lower(email) = e) desc nulls last, (e is not null and lower(email2) = e) desc nulls last, created_at limit 1;
  update clients set email = e where id = cid and lower(email2) = e;$o$, $n$order by (e is not null and lower(email) = e) desc, created_at limit 1;$n$);
select pg_temp.swap('public.public_get_client_id(text,text,text,text,text)', $o$    where (e is not null and e in (lower(email), lower(email2)))
       or$o$, $n$    where (e is not null and lower(email) = e)
       or$n$);
select pg_temp.swap('public._client_card(uuid)', $o$'email', c.email, 'email2', c.email2, 'phone'$o$, $n$'email', c.email, 'phone'$n$);

create or replace function public.public_find_client_id(p_email text, p_phone text) returns uuid
language sql security definer set search_path to 'public' as $function$
  select id from clients
  where (p_email is not null and email = public.clean_email(p_email))
     or (p_phone is not null and phone = p_phone)
  limit 1;
$function$;

create or replace function public._client_pairs()
 returns table (a uuid, b uuid, same_email boolean, same_phone boolean, same_name boolean)
 language sql stable security definer set search_path to 'public'
as $function$
  with c as (
    select id, created_at, nullif(lower(btrim(email)), '') e,
           case when length(public.past_phone(phone)) >= 7 then public.past_phone(phone) end p,
           case when btrim(coalesce(first_name,'')) <> '' and btrim(coalesce(last_name,'')) <> ''
                then lower(regexp_replace(btrim(first_name) || ' ' || btrim(last_name), '\s+', ' ', 'g')) end n
      from public.clients),
  hit as (
    select x.id xi, y.id yi from c x join c y on x.e = y.e and x.id < y.id
    union select x.id, y.id from c x join c y on x.p = y.p and x.id < y.id
    union select x.id, y.id from c x join c y on x.n = y.n and x.id < y.id)
  select h.xi, h.yi, coalesce(x.e = y.e, false), coalesce(x.p = y.p, false), coalesce(x.n = y.n, false)
    from hit h join c x on x.id = h.xi join c y on y.id = h.yi
   where not exists (select 1 from public.client_not_same s where s.a = h.xi and s.b = h.yi)
$function$;

drop trigger if exists b_two_emails on public.clients;
create or replace trigger a_clean_email before insert or update of email on public.clients
  for each row execute function public.clean_email_columns('email');
drop function if exists public.clients_two_emails();
drop function if exists public.find_client_by_email(text);
notify pgrst, 'reload schema';
