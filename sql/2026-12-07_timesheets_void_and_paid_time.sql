-- BtB — timesheets: void with a reason + paid time from the rostered shift
-- 7 Dec 2026, for staff_portal.html v2.1.0. Run the whole thing once in Supabase > SQL Editor.
-- Nothing is deleted. Existing timesheets get their paid times worked out at the end.

-- 1) 'void' becomes an allowed timesheet status
ALTER TABLE public.timesheets DROP CONSTRAINT timesheets_status_check;
ALTER TABLE public.timesheets ADD CONSTRAINT timesheets_status_check
  CHECK (status = ANY (ARRAY['clocked_in','pending','staff_approved','admin_approved','queried','void']));

-- 2) new columns
ALTER TABLE public.timesheets
  ADD COLUMN IF NOT EXISTS void_reason      text,
  ADD COLUMN IF NOT EXISTS voided_at        timestamptz,
  ADD COLUMN IF NOT EXISTS voided_by        uuid REFERENCES public.staff(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS shift_id         uuid REFERENCES public.assigned_shifts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS paid_start       timestamptz,
  ADD COLUMN IF NOT EXISTS paid_end         timestamptz,
  ADD COLUMN IF NOT EXISTS extra_minutes    integer,
  ADD COLUMN IF NOT EXISTS extra_reason     text,
  ADD COLUMN IF NOT EXISTS extra_status     text,
  ADD COLUMN IF NOT EXISTS extra_decided_by uuid REFERENCES public.staff(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS extra_decided_at timestamptz,
  ADD COLUMN IF NOT EXISTS hours_override   numeric;
ALTER TABLE public.timesheets ADD CONSTRAINT timesheets_extra_status_check
  CHECK (extra_status IS NULL OR extra_status = ANY (ARRAY['waiting','paid','not_paid']));

-- 3) works out paid time on the database (so it can't be changed from a phone)
--    - links the timesheet to the person's shift that day (not standby shifts)
--    - paid start = the later of clock-in and shift start (exact minute)
--    - paid end   = the earlier of clock-out and shift end; time after the shift end is
--                   'extra' and waits for an owner/manager to choose Pay or Don't pay
--    - no shift (or no overlap with it) = paid for the clocked time
--    - hours_worked = paid hours, unless an owner/manager typed an override
--    - only owners/managers can void, decide extra time, override hours or change the shift link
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
      -- staff changed their finish time: any earlier decision on extra time no longer applies
      IF NEW.clock_out IS DISTINCT FROM OLD.clock_out THEN
        NEW.extra_status := NULL; NEW.extra_decided_by := NULL; NEW.extra_decided_at := NULL;
      END IF;
    END IF;
  END IF;

  -- link to that day's shift (once)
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

  -- still clocked in (or times not finished): nothing to work out yet
  IF NEW.clock_in IS NULL OR NEW.clock_out IS NULL OR NEW.clock_out <= NEW.clock_in THEN
    NEW.paid_start := NULL; NEW.paid_end := NULL; NEW.extra_minutes := NULL;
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
      NEW.paid_end := NEW.clock_out;
    END IF;
  ELSE
    NEW.paid_start := NEW.clock_in; NEW.paid_end := NEW.clock_out;
    NEW.extra_minutes := NULL; NEW.extra_status := NULL;
    NEW.extra_decided_by := NULL; NEW.extra_decided_at := NULL;
  END IF;

  IF NEW.hours_override IS NOT NULL THEN
    NEW.hours_worked := NEW.hours_override;
  ELSE
    NEW.hours_worked := round((greatest(extract(epoch FROM (NEW.paid_end - NEW.paid_start)), 0) / 3600)::numeric, 2);
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_timesheet_paid_time ON public.timesheets;
CREATE TRIGGER trg_timesheet_paid_time
  BEFORE INSERT OR UPDATE ON public.timesheets
  FOR EACH ROW EXECUTE FUNCTION public.timesheet_paid_time();

-- 4) work out paid times for the timesheets already there
UPDATE public.timesheets SET updated_at = updated_at WHERE clock_out IS NOT NULL;

-- 5) check: shows each timesheet with its clocked and paid times
SELECT work_date, status, clock_in, clock_out, paid_start, paid_end, hours_worked, extra_minutes, extra_status
FROM public.timesheets ORDER BY work_date DESC;
