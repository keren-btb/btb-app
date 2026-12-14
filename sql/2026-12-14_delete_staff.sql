-- 2026-12-14: Delete a staff member for good (test people). Called only by the staff-accounts
-- edge function (admins). Refuses owners and anyone with timesheets (pay records: archive them instead).
-- Removes their shifts and takes them off bookings; other records stay, with the name blanked.
create or replace function public.delete_staff_member(p_staff uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare r record;
begin
  if exists (select 1 from staff where id = p_staff and is_owner) then raise exception 'Owners cannot be deleted'; end if;
  if exists (select 1 from timesheets where staff_id = p_staff) then raise exception 'They have timesheets, which are pay records. Archive them instead.'; end if;
  update game_bookings b set assigned_staff_ids =
      (select coalesce(jsonb_agg(x), '[]'::jsonb)::text from jsonb_array_elements_text(b.assigned_staff_ids::jsonb) x where x <> p_staff::text)
    where b.assigned_staff_ids like '%"' || p_staff::text || '"%';
  delete from assigned_shifts where staff_id = p_staff;
  update assigned_shifts set status = 'open', offered_to = null where offered_to = p_staff and status = 'offered';
  -- links that would block the delete are blanked
  for r in select c.conrelid::regclass as t, a.attname as col from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      where c.contype = 'f' and c.confrelid = 'public.staff'::regclass and c.confdeltype = 'a' and array_length(c.conkey, 1) = 1 loop
    execute format('update %s set %I = null where %I = $1', r.t, r.col, r.col) using p_staff;
  end loop;
  delete from staff where id = p_staff;
end $$;
revoke all on function public.delete_staff_member(uuid) from public, anon, authenticated;
grant execute on function public.delete_staff_member(uuid) to service_role;
