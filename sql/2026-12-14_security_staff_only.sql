-- Security review fix C (Keren's yes, 14 Dec 2026): tables that let ANY logged-in account read or
-- change them now need a staff login (a row in user_roles). Every real login already has one
-- (checked: 0 logins without a role), so staff see no difference. This is a second lock behind
-- "no public sign-ups": if a stranger ever managed to make an account, they'd still see nothing.
-- Customer pages are not affected: they use the separate "anon" rules, which are unchanged.
--
-- Before this file every rule below said `true` (anyone logged in). To undo one, set it back to true.

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select public.current_user_role() is not null
$$;
revoke all on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated, service_role;

-- read-only rules
alter policy "Allow authenticated users to read shifts" on public.assigned_shifts using ((select public.is_staff()));
alter policy cal_events_read on public.cal_events using ((select public.is_staff()));
alter policy cl_areas_read on public.cl_areas using ((select public.is_staff()));
alter policy cl_hazards_read on public.cl_hazards using ((select public.is_staff()));
alter policy cl_issues_read on public.cl_issues using ((select public.is_staff()));
alter policy daily_task_categories_select_authenticated on public.daily_task_categories using ((select public.is_staff()));
alter policy email_blocks_read on public.email_blocks using ((select public.is_staff()));
alter policy email_presets_read on public.email_presets using ((select public.is_staff()));
alter policy "authenticated read templates" on public.enquiry_templates using ((select public.is_staff()));
alter policy games_staff_read on public.games using ((select public.is_staff()));
alter policy general_task_tags_select_authenticated on public.general_task_tags using ((select public.is_staff()));
alter policy general_task_templates_select_authenticated on public.general_task_templates using ((select public.is_staff()));
alter policy settings_staff_read on public.settings using ((select public.is_staff()));
alter policy task_checklist_types_select_authenticated on public.task_checklist_types using ((select public.is_staff()));
alter policy task_template_fields_select_authenticated on public.task_template_fields using ((select public.is_staff()));
alter policy task_templates_select_authenticated on public.task_templates using ((select public.is_staff()));

-- add-only rules
alter policy cal_events_insert on public.cal_events with check ((select public.is_staff()));
alter policy cl_cashups_insert on public.cl_cashups with check ((select public.is_staff()));
alter policy cl_incidents_insert on public.cl_incidents with check ((select public.is_staff()));
alter policy cl_issues_insert on public.cl_issues with check ((select public.is_staff()));
alter policy waivers_staff_insert on public.waivers with check ((select public.is_staff()));

-- change rules (who may change stays the same; the saved result must come from a staff login)
alter policy cal_events_update on public.cal_events using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy cl_issues_update on public.cl_issues using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy cl_cashups_update on public.cl_cashups with check ((select public.is_staff()));
alter policy cl_incidents_update on public.cl_incidents with check ((select public.is_staff()));
alter policy waivers_staff_update on public.waivers with check ((select public.is_staff()));

-- read-and-change rules
alter policy cl_issue_steps_all on public.cl_issue_steps using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_daily_task_instances on public.daily_task_instances using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy "authenticated write templates" on public.enquiry_templates using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy game_wishlist_authenticated_all on public.game_wishlist using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_general_task_instances on public.general_task_instances using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all on public.help_alerts using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_personal_tasks on public.personal_tasks using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_products on public.products using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_push_subscriptions on public.push_subscriptions using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_quick_sales on public.quick_sales using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_staff_shifts on public.staff_shifts using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_task_instance_responses on public.task_instance_responses using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_task_instances on public.task_instances using ((select public.is_staff())) with check ((select public.is_staff()));
alter policy authenticated_all_vouchers on public.vouchers using ((select public.is_staff())) with check ((select public.is_staff()));

-- Task Hub photos (storage)
alter policy task_photos_staff_only on storage.objects
  using (bucket_id = 'task-photos' and (select public.is_staff()))
  with check (bucket_id = 'task-photos' and (select public.is_staff()));
