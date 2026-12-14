-- 2026-12-14: Contractors who charge GST.
-- staff.gst_registered: the person invoices through a GST-registered business, so their invoice adds 15% GST
-- on top of their hourly rate. Only owners/managers can change it. Jorja is set to yes (Keren, 14 Dec 2026).
-- Contractors (employment_type 'contractor') are paid their rate on public holidays (no time and a half);
-- that is done in the Staff Portal, not here. Changes no timesheet.
-- Run in Supabase: SQL Editor > New query > paste all of this > Run.

ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS gst_registered boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.protect_staff_gst_registered()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_admin_or_manager() AND NEW.gst_registered IS DISTINCT FROM OLD.gst_registered THEN
    RAISE EXCEPTION 'Only admins/managers can change this field';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_protect_staff_gst_registered ON public.staff;
CREATE TRIGGER trg_protect_staff_gst_registered BEFORE UPDATE ON public.staff
  FOR EACH ROW EXECUTE FUNCTION public.protect_staff_gst_registered();

UPDATE public.staff SET gst_registered = true WHERE id = 'dca09c94-c5e0-4d7b-86c4-f7fac66ced77';
