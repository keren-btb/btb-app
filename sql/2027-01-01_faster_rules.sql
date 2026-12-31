-- 1 Jan 2027 (Keren: "see what you can do to make my app faster"). Run 1 Jan 2027 on Keren's "Yes".
-- The rules about who may see what stay word for word the same. The only change: "is this login an owner / a manager /
-- the front desk?" is now worked out ONCE for each question the app asks, not once for EVERY ROW it looks at.
-- (select f()) is Supabase's own advice for this. Only the USING half is touched; the checks on saving are untouched.
-- Tested on a copy with made-up data: 8 kinds of login, past-customer lock on and off, every table below: the same rows
-- can be seen and the same rows can be changed, before and after.
-- Undo: sql/2027-01-01_faster_rules_undo.sql
begin;
set local lock_timeout = '3s'; -- gives up at once rather than holding anyone up; just run it again

-- Clients and their messages (my_client() begins with the same sees_all_bookings() question, so asking it first changes nothing)
alter policy clients_staff_select on public.clients using ((select public.sees_all_bookings()) or public.my_client(id, created_by_staff));
alter policy clients_staff_update on public.clients using ((select public.sees_all_bookings()) or public.my_client(id, created_by_staff));
alter policy fd_limit_clients on public.clients using ((not (select public.is_front_desk_login())) or (created_at >= ((now() - '2 days'::interval))::timestamp without time zone) or public.fd_client_in_window(id));
alter policy fd_limit_messages on public.client_interactions using ((not (select public.is_front_desk_login())) or (created_at >= ((now() - '14 days'::interval))::timestamp without time zone) or public.fd_client_in_window(client_id));

-- Bookings and waivers
alter policy fd_limit_bookings on public.game_bookings using ((not (select public.is_front_desk_login())) or (booking_date is null) or (booking_date >= ((select public.nz_today()) - 1)) or (updated_at >= ((now() - '3 days'::interval))::timestamp without time zone) or (deposit_paid_at >= (now() - '3 days'::interval)));
alter policy fd_limit_waivers on public.waivers using ((not (select public.is_front_desk_login())) or (coalesce(signed_at, now()) >= (now() - '2 days'::interval)) or public.fd_booking_in_window(booking_id));
alter policy gm_limit_waivers on public.waivers using ((select public.sees_all_bookings()) or public.gm_booking_near(booking_id));

-- Task Hub
alter policy cl_areas_write on public.cl_areas using ((select public.can_edit_task_config()));
alter policy cl_templates_read on public.cl_templates using ((kind <> 'owners'::text) or (select public.is_owner()));
alter policy cl_templates_write on public.cl_templates using ((select public.can_edit_task_config()) and ((kind <> 'owners'::text) or (select public.is_owner())));
alter policy cl_items_write on public.cl_items using ((select public.can_edit_task_config()) and (exists (select 1 from public.cl_templates t where t.id = cl_items.template_id)));
alter policy cl_runs_read on public.cl_runs using ((not owners_only) or (select public.is_owner()));
alter policy cl_runs_update on public.cl_runs using ((not owners_only) or (select public.is_owner()));
alter policy cl_todos_read on public.cl_todos using ((not owners_only) or (select public.is_owner()));
alter policy cl_todos_update on public.cl_todos using ((not owners_only) or (select public.is_owner()));

-- Staff Portal and Activity log
alter policy timesheets_select_own_or_admin on public.timesheets using ((staff_id in (select staff.id from public.staff where staff.user_role_id = (select auth.uid()))) or (select public.is_admin_or_manager()));
alter policy staff_availability_select_own_or_admin on public.staff_availability using ((staff_id in (select staff.id from public.staff where staff.user_role_id = (select auth.uid()))) or (select public.is_admin_or_manager()));
alter policy staff_recurring_event_review_select_own_or_admin on public.staff_recurring_event_review using ((staff_id in (select staff.id from public.staff where staff.user_role_id = (select auth.uid()))) or (select public.is_admin_or_manager()));
alter policy activity_log_owners_read on public.activity_log using ((select public.is_owner()));
commit;
