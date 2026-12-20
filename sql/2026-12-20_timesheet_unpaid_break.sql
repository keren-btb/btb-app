-- APPLIED 20 Dec 2026 as migration timesheet_unpaid_break (Keren: put it on).
-- 2026-12-20  Full app test #63 (Keren's Option A): breaks on long shifts.
-- Keren's rule: staff who work more than 5 hours get a paid 10-minute break and an unpaid 30-minute break.
-- Contractors (e.g. Jorja) and owners are left out. The app takes the 30 minutes off paid time by itself.
-- Only for work from 20 Dec 2026 on, so earlier timesheets are not changed. An owner's hours override still wins.
-- My hours shows "10m paid + 30m unpaid" on those rows and a dash on the rest (was a fixed "30m" on every row).

alter table public.timesheets add column if not exists unpaid_break_minutes integer not null default 0;

CREATE OR REPLACE FUNCTION public.timesheet_paid_time()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  boss boolean := public.is_admin_or_manager();
  sh record;
  s_start timestamptz;
  s_end timestamptz;
  extra integer;
BEGIN
  IF NOT boss THEN
    IF TG_OP = 'INSERT' THEN
      NEW.void_reason := NULL; NEW.voided_at := NULL; NEW.voided_by := NULL;
      NEW.extra_status := NULL; NEW.extra_decided_by := NULL; NEW.extra_decided_at := NULL;
      NEW.hours_override := NULL; NEW.shift_id := NULL;
      IF NEW.status NOT IN ('clocked_in','pending') THEN NEW.status := 'pending'; END IF;
    ELSE
      NEW.void_reason := OLD.void_reason; NEW.voided_at := OLD.voided_at; NEW.voided_by := OLD.voided_by;
      NEW.extra_decided_by := OLD.extra_decided_by; NEW.extra_decided_at := OLD.extra_decided_at;
      NEW.hours_override := OLD.hours_override; NEW.shift_id := OLD.shift_id;
      NEW.extra_status := OLD.extra_status;
      IF NEW.clock_out IS DISTINCT FROM OLD.clock_out THEN
        NEW.extra_status := NULL; NEW.extra_decided_by := NULL; NEW.extra_decided_at := NULL;
      END IF;
    END IF;
  END IF;

  -- link to that day's shift (once; standby shifts don't count)
  IF NEW.shift_id IS NULL AND NEW.clock_in IS NOT NULL AND NEW.staff_id IS NOT NULL THEN
    SELECT a.id INTO NEW.shift_id
      FROM public.assigned_shifts a
     WHERE a.staff_id = NEW.staff_id
       AND a.shift_date = NEW.work_date
       AND a.status IN ('assigned','claimed','unclaim_requested')
       AND COALESCE(a.is_standby, false) = false
       AND a.custom_start_time IS NOT NULL AND a.custom_end_time IS NOT NULL
     ORDER BY abs(extract(epoch FROM ((a.shift_date + a.custom_start_time) AT TIME ZONE 'Pacific/Auckland') - NEW.clock_in))
     LIMIT 1;
  END IF;

  -- still clocked in: nothing to work out yet
  IF NEW.clock_in IS NULL OR NEW.clock_out IS NULL OR NEW.clock_out <= NEW.clock_in THEN
    NEW.paid_start := NULL; NEW.paid_end := NULL; NEW.extra_minutes := NULL;
    NEW.unpaid_break_minutes := 0;
    IF NEW.extra_status = 'waiting' THEN NEW.extra_status := NULL; END IF;
    IF NEW.hours_override IS NOT NULL THEN NEW.hours_worked := NEW.hours_override; END IF;
    RETURN NEW;
  END IF;

  SELECT a.shift_date, a.custom_start_time, a.custom_end_time INTO sh
    FROM public.assigned_shifts a WHERE a.id = NEW.shift_id;
  IF FOUND AND sh.custom_start_time IS NOT NULL AND sh.custom_end_time IS NOT NULL THEN
    s_start := (sh.shift_date + sh.custom_start_time) AT TIME ZONE 'Pacific/Auckland';
    s_end   := (sh.shift_date + sh.custom_end_time)   AT TIME ZONE 'Pacific/Auckland';
    IF s_end <= s_start THEN s_end := s_end + interval '1 day'; END IF;
  END IF;

  IF s_start IS NOT NULL AND NEW.clock_in < s_end AND NEW.clock_out > s_start THEN
    NEW.paid_start := greatest(NEW.clock_in, s_start);
    extra := floor(extract(epoch FROM (NEW.clock_out - s_end)) / 60);
    IF extra >= 1 THEN
      NEW.extra_minutes := extra;
      IF NEW.extra_status IS NULL THEN NEW.extra_status := 'waiting'; END IF;
      NEW.paid_end := CASE WHEN NEW.extra_status = 'paid' THEN NEW.clock_out ELSE s_end END;
    ELSE
      NEW.extra_minutes := NULL; NEW.extra_status := NULL;
      NEW.extra_decided_by := NULL; NEW.extra_decided_at := NULL;
      -- under a full minute over: pay stops at the shift end, not the clock-out
      NEW.paid_end := least(NEW.clock_out, s_end);
    END IF;
  ELSE
    NEW.paid_start := NEW.clock_in; NEW.paid_end := NEW.clock_out;
    NEW.extra_minutes := NULL; NEW.extra_status := NULL;
    NEW.extra_decided_by := NULL; NEW.extra_decided_at := NULL;
  END IF;

  -- 20 Dec 2026 (Keren's Option A): staff (not contractors, not owners) who work more than 5 hours
  -- get a paid 10-minute break and an unpaid 30-minute break; the 30 minutes comes off paid time.
  -- Only for work from 20 Dec 2026 on. An owner's hours override still wins.
  NEW.unpaid_break_minutes := 0;
  IF NEW.work_date >= date '2026-12-20'
     AND extract(epoch FROM (NEW.paid_end - NEW.paid_start)) > 5 * 3600
     AND EXISTS (SELECT 1 FROM public.staff st WHERE st.id = NEW.staff_id
                  AND COALESCE(st.is_owner, false) = false
                  AND COALESCE(st.employment_type, '') <> 'contractor') THEN
    NEW.unpaid_break_minutes := 30;
  END IF;

  IF NEW.hours_override IS NOT NULL THEN
    NEW.hours_worked := NEW.hours_override;
  ELSE
    NEW.hours_worked := round((greatest(extract(epoch FROM (NEW.paid_end - NEW.paid_start)) - NEW.unpaid_break_minutes * 60, 0) / 3600)::numeric, 2);
  END IF;
  RETURN NEW;
END;
$function$;
