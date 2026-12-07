-- 2026-12-07: Let staff clock themselves out.
-- Problem: James's clock-out on 5 Dec failed with "Only admins/managers can change these fields",
-- because the timesheet guard blocked ANY status change by non-admins, and clocking out changes
-- status from clocked_in to pending. Every gamemaster would hit this.
-- Fix: non-admins may still NOT change hourly_rate_used, admin_approved, admin_approved_at or admin_notes.
-- For status they may only do the two normal staff moves:
--   clocked_in -> pending          (clock out)
--   pending / queried -> staff_approved   (approve their own timesheet)
-- Anything else (e.g. setting admin_approved) stays admin/manager only.
-- Run in Supabase: SQL Editor > New query > paste all of this > Run.

CREATE OR REPLACE FUNCTION public.protect_timesheet_admin_columns()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT is_admin_or_manager() THEN
    IF NEW.hourly_rate_used IS DISTINCT FROM OLD.hourly_rate_used
       OR NEW.admin_approved IS DISTINCT FROM OLD.admin_approved
       OR NEW.admin_approved_at IS DISTINCT FROM OLD.admin_approved_at
       OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes
    THEN
      RAISE EXCEPTION 'Only admins/managers can change these fields';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status
       AND NOT (
         (OLD.status = 'clocked_in' AND NEW.status = 'pending')
         OR (OLD.status IN ('pending','queried') AND NEW.status = 'staff_approved')
       )
    THEN
      RAISE EXCEPTION 'Only admins/managers can change these fields';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;
