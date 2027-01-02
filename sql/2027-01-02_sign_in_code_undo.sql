-- Takes the sign-in code out again (sql/2027-01-02_sign_in_code.sql). To only turn it OFF, run: select public.two_step_switch(false);
-- The phones set up for codes stay, because past customers use them too.
alter role authenticator reset pgrst.db_pre_request;
notify pgrst, 'reload config';
-- STEP 1
drop trigger if exists two_step_password_check on auth.users;
drop policy if exists sign_in_code on storage.objects;
drop policy if exists sign_in_code on public.game_bookings;
drop policy if exists sign_in_code on public.help_alerts;
drop policy if exists sign_in_code on public.settings;
-- my_login() as it was (sql/2027-01-01_my_login.sql)
create or replace function public.my_login()
returns json language sql stable security definer set search_path to '' as $$
  select to_json(r) from public.user_roles r
   where r.id = auth.uid()
     and exists (select 1 from auth.sessions s where s.id = nullif(auth.jwt()->>'session_id', '')::uuid and s.user_id = auth.uid())
     and exists (select 1 from auth.users u where u.id = auth.uid() and (u.banned_until is null or u.banned_until < now()))
$$;
notify pgrst, 'reload schema';

-- STEP 2, later, as a separate run: only after the app has been opened and works without the guard. The web address must never
-- be left asking for a function that isn't there, so check first that this gives no row:
--   select 1 from pg_roles r, unnest(r.rolconfig) c where r.rolname = 'authenticator' and c like 'pgrst.db_pre_request=%';
-- drop function if exists public.two_step_guard(), public.two_step_status(), public.two_step_known_device(text),
--   public.two_step_enter(text,boolean,text), public.two_step_add_device(text), public.two_step_confirm_device(uuid,text,boolean,text),
--   public.two_step_my_password(), public._two_step_password_check(),
--   public.two_step_remove_device(uuid), public.two_step_forget(uuid,uuid), public.two_step_widgets(uuid,boolean),
--   public.two_step_help_code(uuid), public.two_step_switch(boolean,text), public._two_step_log(text,uuid),
--   public._two_step_pass(text,boolean,text), public._two_step_fresh(), public._two_step_name(uuid), public._two_step_until(int), public.two_step_ok(),
--   public._two_step_required(uuid), public._two_step_admin(uuid);
-- drop table if exists public.two_step_sessions, public.two_step_known, public.two_step_people, public.two_step_settings,
--   public.two_step_tries, public.two_step_help, public.two_step_password;
-- The edge functions ask two_step_ok(), so put their earlier versions back before this step.
-- (past_lock_devices.entry and the name 'BtB app' for new set-ups stay: the past customers' box shows them.)
