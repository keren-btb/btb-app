-- Undo for 2026-12-28_clean_email_addresses.sql. Addresses already cleaned stay clean.
do $do$
declare d text; n text := 'nullif(lower(public.clean_email(coalesce(p_email, ''''))), '''')';
begin
  d := pg_get_functiondef('public.public_get_client_id(text,text,text,text,text)'::regprocedure);
  execute replace(d, n, 'nullif(lower(btrim(coalesce(p_email, ''''))), '''')');
  d := pg_get_functiondef('public.staff_find_client_id(text,text)'::regprocedure);
  execute replace(d, n, 'nullif(lower(btrim(coalesce(p_email,''''))), '''')');
end $do$;
create or replace function public.public_find_client_id(p_email text, p_phone text) returns uuid
language sql security definer set search_path to 'public' as $function$
  select id from clients
  where (p_email is not null and email = p_email)
     or (p_phone is not null and phone = p_phone)
  limit 1;
$function$;
drop trigger if exists a_clean_email on public.clients;
drop trigger if exists a_clean_email on public.waivers;
drop trigger if exists a_clean_email on public.invoice_requests;
drop trigger if exists a_clean_email on public.invoices;
drop trigger if exists a_clean_email on public.quick_sales;
drop trigger if exists a_clean_email on public.staff;
drop trigger if exists a_clean_email on public.user_roles;
drop function if exists public.clean_email_columns();
drop function if exists public.clean_email(text);
