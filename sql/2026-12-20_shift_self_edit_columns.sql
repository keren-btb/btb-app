-- App test fix B9 (finding #40, database part). APPLIED 20 Dec 2026 as migration shift_self_edit_columns, on Keren's yes.
-- Before: when a staff member claims an open shift, or asks to unclaim their own shift, the database
--   checked the day, times and a few other columns, but they could also change the shift's notes and other
--   columns (who created it, who it was offered to, and so on) in the same save.
--   (The Staff Portal already shows notes and unclaim reasons as plain text since 14 Dec, so nothing typed
--   there can run on an owner's screen; this closes the database side.)
-- After: claiming may only set staff_id, status 'claimed' and claimed_at. Asking to unclaim may only set
--   status 'unclaim_requested' and the reason. Everything else must stay as it was. Owners, managers,
--   server functions and the automatic owner-shift sync are unchanged.

create or replace function public.enforce_assigned_shifts_self_edit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  my_staff_id uuid;
BEGIN
  IF coalesce(current_setting('btb.auto_gm_sync', true), '') = 'on' THEN
    RETURN NEW;
  END IF;

  IF public.is_admin_or_manager() THEN
    RETURN NEW;
  END IF;

  -- server-side functions using the service role key (e.g. shift-offer: YES assigns the shift)
  IF coalesce(auth.role(), '') = 'service_role' THEN
    RETURN NEW;
  END IF;

  SELECT id INTO my_staff_id FROM public.staff WHERE user_role_id = auth.uid();

  -- claiming an open shift: only staff_id, status and claimed_at may change
  IF OLD.status = 'open' AND OLD.staff_id IS NULL
     AND NEW.staff_id = my_staff_id AND NEW.status = 'claimed'
     AND (to_jsonb(NEW) - array['staff_id','status','claimed_at']) = (to_jsonb(OLD) - array['staff_id','status','claimed_at'])
  THEN
    RETURN NEW;
  END IF;

  -- asking to unclaim your own shift: only status and the reason may change
  IF OLD.staff_id = my_staff_id AND NEW.status = 'unclaim_requested'
     AND (to_jsonb(NEW) - array['status','unclaim_reason']) = (to_jsonb(OLD) - array['status','unclaim_reason'])
  THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Only admins/managers can make this change to a shift';
END;
$function$;
