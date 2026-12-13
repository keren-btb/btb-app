-- 2026-12-14 Shift offers, part 2
-- The shift-offer email function updates assigned_shifts with the service role key (no logged-in user),
-- so the existing self-edit guard blocked it. Let the service role through (only server code holds that
-- key); everything else is unchanged.
CREATE OR REPLACE FUNCTION public.enforce_assigned_shifts_self_edit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  my_staff_id uuid;
BEGIN
  IF public.is_admin_or_manager() THEN
    RETURN NEW;
  END IF;

  -- server-side functions using the service role key (e.g. shift-offer: YES assigns the shift)
  IF coalesce(auth.role(), '') = 'service_role' THEN
    RETURN NEW;
  END IF;

  SELECT id INTO my_staff_id FROM public.staff WHERE user_role_id = auth.uid();

  IF OLD.status = 'open' AND OLD.staff_id IS NULL
     AND NEW.staff_id = my_staff_id AND NEW.status = 'claimed'
     AND NEW.shift_date = OLD.shift_date AND NEW.custom_start_time = OLD.custom_start_time
     AND NEW.custom_end_time = OLD.custom_end_time AND NEW.shift_type = OLD.shift_type
     AND NEW.required_role IS NOT DISTINCT FROM OLD.required_role
     AND NEW.is_standby IS NOT DISTINCT FROM OLD.is_standby
     AND NEW.series_id IS NOT DISTINCT FROM OLD.series_id
     AND NEW.slot_group_id IS NOT DISTINCT FROM OLD.slot_group_id
  THEN
    RETURN NEW;
  END IF;

  IF OLD.staff_id = my_staff_id AND NEW.staff_id = OLD.staff_id
     AND NEW.status = 'unclaim_requested'
     AND NEW.shift_date = OLD.shift_date AND NEW.custom_start_time = OLD.custom_start_time
     AND NEW.custom_end_time = OLD.custom_end_time
  THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Only admins/managers can make this change to a shift';
END;
$function$;
