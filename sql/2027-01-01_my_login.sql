-- 1 Jan 2027 (Keren: "see what you can do to make my app faster"). Run 1 Jan 2027 on Keren's "Yes".
-- my_login(): the signed-in person's own row in user_roles (name, role, page ticks), or nothing.
-- It is the same row btb-admin's get_my_role gives them today, but straight from the database (tens of milliseconds
-- instead of about half a second). btb_role.js asks it first and falls back to btb-admin, so the pages work with or without it.
-- Nobody can ask about anyone else: there is nothing to pass in, and it only looks up the login that is asking.
-- It gives nothing for a login that has been logged out, archived or deleted; the page then asks btb-admin, which refuses as it does today.
-- Undo: sql/2027-01-01_my_login_undo.sql
create or replace function public.my_login()
returns json
language sql
stable
security definer
set search_path to ''
as $$
  select to_json(r) from public.user_roles r
   where r.id = auth.uid()
     and exists (select 1 from auth.sessions s where s.id = nullif(auth.jwt()->>'session_id', '')::uuid and s.user_id = auth.uid())
     and exists (select 1 from auth.users u where u.id = auth.uid() and (u.banned_until is null or u.banned_until < now()))
$$;
revoke all on function public.my_login() from public, anon;
grant execute on function public.my_login() to authenticated;
notify pgrst, 'reload schema';
