-- 28 Dec 2026. Keren: "it hasn't sent as she typed her email address with a space in it ... give me a way to cope with this
-- in the future". The safety net: whatever page or service an email address comes from, the database takes the spaces out
-- as it is saved. Same rules as btb_email_check.js and the btb-admin and btb-public functions. Change them all together.
-- It never guesses. A space goes only where that can't change whose address it is: at the ends, beside the @, or in the
-- unfinished part after the @. "Sam Lee sam@x.com" is left as it is, because joining it up would make a different address.
-- Adds 2 functions and 7 triggers, and updates 3 functions so a customer is still found when the address has a space in it.
-- No saved address is changed by this file. Undo: 2026-12-28_clean_email_addresses_undo.sql

create or replace function public.clean_email(p text) returns text
language plpgsql immutable set search_path to 'public' as $fn$
declare s text; l text; d text; bit text; acc text := '';
begin
  if p is null then return null; end if;
  -- hidden characters (zero width, direction marks and so on), then every kind of space becomes one ordinary space
  s := regexp_replace(p, '[\u0001-\u0008\u000e-\u001f\u007f-\u0084\u0086-\u009f\u00ad\u034f\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff]', '', 'g');
  s := btrim(regexp_replace(s, '[ \t\n\v\f\r\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+', ' ', 'g'));
  if position(' ' in s) = 0 or length(s) - length(replace(s, '@', '')) <> 1 then return s; end if;
  l := btrim(split_part(s, '@', 1)); d := btrim(split_part(s, '@', 2));
  if position(' ' in l) > 0 then return s; end if;
  foreach bit in array string_to_array(d, ' ') loop
    if acc !~ '[^.]\.[^.]' or left(bit, 1) = '.' or (right(acc, 1) = '.' and bit ~ '^[A-Za-z]{2}$') then acc := acc || bit;
    else return s; end if;
  end loop;
  if (l || '@' || acc) ~ '^[A-Za-z0-9!#$%&''*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&''*+/=?^_`{|}~-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z][A-Za-z0-9-]*[A-Za-z0-9]$'
    then return l || '@' || acc; end if;
  return s;
end $fn$;

-- One trigger function for every table: the column names come from the trigger.
create or replace function public.clean_email_columns() returns trigger
language plpgsql security definer set search_path to 'public' as $fn$
declare c text; was text; now_is text;
begin
  foreach c in array tg_argv loop
    was := to_jsonb(new) ->> c;
    if was is not null then
      now_is := public.clean_email(was);
      if now_is is distinct from was then new := jsonb_populate_record(new, jsonb_build_object(c, now_is)); end if;
    end if;
  end loop;
  return new;
end $fn$;
revoke all on function public.clean_email(text) from public, anon, authenticated;
revoke all on function public.clean_email_columns() from public, anon, authenticated;
grant execute on function public.clean_email(text) to service_role;

create or replace trigger a_clean_email before insert or update of email on public.clients for each row execute function public.clean_email_columns('email');
create or replace trigger a_clean_email before insert or update of email on public.waivers for each row execute function public.clean_email_columns('email');
create or replace trigger a_clean_email before insert or update of email on public.invoice_requests for each row execute function public.clean_email_columns('email');
create or replace trigger a_clean_email before insert or update of bill_email on public.invoices for each row execute function public.clean_email_columns('bill_email');
create or replace trigger a_clean_email before insert or update of invoice_email on public.quick_sales for each row execute function public.clean_email_columns('invoice_email');
create or replace trigger a_clean_email before insert or update of email, personal_email on public.staff for each row execute function public.clean_email_columns('email', 'personal_email');
create or replace trigger a_clean_email before insert or update of email on public.user_roles for each row execute function public.clean_email_columns('email');

-- Finding a customer: the typed address is cleaned first, so "sam@ gmail.com" finds Sam and no second record is made.
create or replace function public.public_find_client_id(p_email text, p_phone text) returns uuid
language sql security definer set search_path to 'public' as $function$
  select id from clients
  where (p_email is not null and email = public.clean_email(p_email))
     or (p_phone is not null and phone = p_phone)
  limit 1;
$function$;

-- The other two finders are long, and only one line in each changes, so the line is swapped inside the live function.
-- If a line isn't exactly as expected, this stops and changes nothing.
do $do$
declare d text; o text := 'nullif(lower(btrim(coalesce(p_email, ''''))), '''')'; o2 text := 'nullif(lower(btrim(coalesce(p_email,''''))), '''')';
        n text := 'nullif(lower(public.clean_email(coalesce(p_email, ''''))), '''')';
begin
  d := pg_get_functiondef('public.public_get_client_id(text,text,text,text,text)'::regprocedure);
  if position(o in d) = 0 then raise exception 'public_get_client_id is not as expected'; end if;
  execute replace(d, o, n);
  d := pg_get_functiondef('public.staff_find_client_id(text,text)'::regprocedure);
  if position(o2 in d) = 0 then raise exception 'staff_find_client_id is not as expected'; end if;
  execute replace(d, o2, n);
end $do$;
