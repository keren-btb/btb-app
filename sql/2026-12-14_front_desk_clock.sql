-- 2026-12-14: Clock in / out at the front desk, and where each timesheet came from.
-- 1. timesheets.clocked_via: 'portal' (staff's own Staff Portal), 'front_desk', 'owner' (an owner/manager
--    clocked them in or added the hours), 'by_hand' (staff added a missed day by hand). Old rows stay empty.
--    Only owners/managers can change it after the row is made.
-- 2. fd_clock_board(): what the front desk Clock in screen shows — today's rostered shifts, who is clocked in,
--    and the names of active staff. Owners/managers and the front desk login see everyone; a staff login sees only itself.
-- 3. fd_clock(staff, action, reason): clock someone in or out at the front desk, at the time it is pressed
--    (times can't be typed here; owners change times in Staff Portal › Timesheets). 'reason' saves why they
--    stayed after the shift. Owners/managers and the front desk login can do this for anyone; a staff login
--    only for themselves.
-- Changes no existing timesheet. Run in Supabase: SQL Editor > New query > paste all of this > Run.

ALTER TABLE public.timesheets ADD COLUMN IF NOT EXISTS clocked_via text;

CREATE OR REPLACE FUNCTION public.timesheet_lock_clocked_via()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_admin_or_manager() THEN
    NEW.clocked_via := OLD.clocked_via;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_timesheet_lock_clocked_via ON public.timesheets;
CREATE TRIGGER trg_timesheet_lock_clocked_via BEFORE UPDATE ON public.timesheets
  FOR EACH ROW EXECUTE FUNCTION public.timesheet_lock_clocked_via();

-- who is calling: 'boss' (admin/manager), 'desk' (front desk login: front_desk page ticked, no staff record),
-- 'self' (a staff login), or NULL
CREATE OR REPLACE FUNCTION public.fd_clock_caller()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN NULL
    WHEN public.is_admin_or_manager() THEN 'boss'
    WHEN EXISTS (SELECT 1 FROM public.staff s WHERE s.user_role_id = auth.uid() AND s.active) THEN 'self'
    WHEN EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.id = auth.uid() AND ur.allowed_tabs::text LIKE '%"front_desk"%') THEN 'desk'
    ELSE NULL END;
$function$;

CREATE OR REPLACE FUNCTION public.fd_clock_board()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  who text := public.fd_clock_caller();
  me uuid;
  today date := (now() AT TIME ZONE 'Pacific/Auckland')::date;
BEGIN
  IF who IS NULL THEN RAISE EXCEPTION 'This login can''t use the clock'; END IF;
  IF who = 'self' THEN SELECT s.id INTO me FROM public.staff s WHERE s.user_role_id = auth.uid() AND s.active LIMIT 1; END IF;
  RETURN jsonb_build_object(
    'now', now(),
    'staff', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) ORDER BY s.name)
                FROM public.staff s WHERE s.active AND (me IS NULL OR s.id = me)), '[]'::jsonb),
    'shifts', COALESCE((SELECT jsonb_agg(jsonb_build_object('staff_id', a.staff_id, 'start', a.custom_start_time,
                  'end', a.custom_end_time, 'standby', COALESCE(a.is_standby, false)) ORDER BY a.custom_start_time)
                FROM public.assigned_shifts a
                WHERE a.shift_date = today AND a.staff_id IS NOT NULL
                  AND a.status IN ('assigned','claimed','unclaim_requested')
                  AND (me IS NULL OR a.staff_id = me)), '[]'::jsonb),
    'clocks', COALESCE((SELECT jsonb_agg(jsonb_build_object('staff_id', t.staff_id, 'clock_in', t.clock_in,
                  'clock_out', t.clock_out, 'status', t.status, 'work_date', t.work_date) ORDER BY t.clock_in)
                FROM public.timesheets t
                WHERE (t.work_date = today OR t.status = 'clocked_in') AND t.status <> 'void'
                  AND (me IS NULL OR t.staff_id = me)), '[]'::jsonb)
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.fd_clock(p_staff uuid, p_action text, p_reason text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  who text := public.fd_clock_caller();
  me uuid;
  st record;
  ts public.timesheets;
  today date := (now() AT TIME ZONE 'Pacific/Auckland')::date;
BEGIN
  IF who IS NULL THEN RAISE EXCEPTION 'This login can''t use the clock'; END IF;
  IF who = 'self' THEN
    SELECT s.id INTO me FROM public.staff s WHERE s.user_role_id = auth.uid() AND s.active LIMIT 1;
    IF p_staff IS DISTINCT FROM me THEN RAISE EXCEPTION 'You can only clock yourself in or out'; END IF;
  END IF;
  SELECT id, name, hourly_rate INTO st FROM public.staff WHERE id = p_staff AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Staff member not found'; END IF;

  IF p_action = 'in' THEN
    IF EXISTS (SELECT 1 FROM public.timesheets WHERE staff_id = p_staff AND status = 'clocked_in') THEN
      RAISE EXCEPTION '% is already clocked in', st.name;
    END IF;
    INSERT INTO public.timesheets (staff_id, work_date, clock_in, hourly_rate_used, status, clocked_via)
    VALUES (p_staff, today, now(), COALESCE(st.hourly_rate, 0), 'clocked_in', 'front_desk')
    RETURNING * INTO ts;
  ELSIF p_action = 'out' THEN
    SELECT * INTO ts FROM public.timesheets WHERE staff_id = p_staff AND status = 'clocked_in'
      ORDER BY clock_in DESC LIMIT 1;
    IF NOT FOUND THEN RAISE EXCEPTION '% isn''t clocked in', st.name; END IF;
    IF ts.work_date <> today THEN
      RAISE EXCEPTION '% has been clocked in since %. An owner needs to put in the finish time.', st.name, to_char(ts.work_date, 'Dy DD Mon');
    END IF;
    UPDATE public.timesheets
       SET clock_out = now(), status = 'pending', updated_at = now(),
           hours_worked = round((extract(epoch FROM (now() - clock_in)) / 3600)::numeric, 2)
     WHERE id = ts.id RETURNING * INTO ts;
  ELSIF p_action = 'reason' THEN
    SELECT * INTO ts FROM public.timesheets WHERE staff_id = p_staff AND work_date = today
       AND extra_status = 'waiting' ORDER BY clock_in DESC LIMIT 1;
    IF NOT FOUND THEN RAISE EXCEPTION 'Nothing to explain'; END IF;
    UPDATE public.timesheets SET extra_reason = left(btrim(p_reason), 300), updated_at = now()
     WHERE id = ts.id RETURNING * INTO ts;
  ELSE
    RAISE EXCEPTION 'Unknown action';
  END IF;

  RETURN jsonb_build_object('id', ts.id, 'staff_id', ts.staff_id, 'name', st.name, 'status', ts.status,
    'clock_in', ts.clock_in, 'clock_out', ts.clock_out, 'hours', ts.hours_worked,
    'extra_minutes', ts.extra_minutes, 'extra_status', ts.extra_status);
END;
$function$;

REVOKE ALL ON FUNCTION public.fd_clock_caller() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fd_clock_board() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fd_clock(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fd_clock_caller() TO authenticated;
GRANT EXECUTE ON FUNCTION public.fd_clock_board() TO authenticated;
GRANT EXECUTE ON FUNCTION public.fd_clock(uuid, text, text) TO authenticated;
