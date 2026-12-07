-- 7 Dec 2026 — Task Hub v2.5.0: new checklist timing 'before_booking' (Before every game in this room).
-- Applied to Supabase on 7 Dec 2026.
alter table public.cl_templates drop constraint cl_templates_trigger_check;
alter table public.cl_templates add constraint cl_templates_trigger_check check (trigger = any (array['after_booking','before_booking','before_first_booking','open_days','schedule','once','on_demand']));

-- The two room set-ups copied from Connecteam use it:
update public.cl_templates set trigger='before_booking', updated_at=now() where name in ('Set up for Sherlock','Gregg set-up');
