-- App test fix B12 (finding #49, archived documents). APPLIED 20 Dec 2026 as migration staff_documents_archived_files, on Keren's yes.
-- Before: Staff Portal > Documents hides archived documents from staff, but the file itself could still be
--   downloaded by any login, because the storage rule only looked at the folder name (everyone/... or
--   person/<their id>/...).
-- After: staff can download a file only while its document is live (not archived) and is for everyone or for
--   them. Owners can still download everything. Today there are no staff documents at all, so nothing changes
--   for anyone yet.

drop policy if exists staff_documents_read on storage.objects;
create policy staff_documents_read on storage.objects for select to authenticated
  using (bucket_id = 'staff-documents' and (
    public.is_owner()
    or exists (select 1 from public.staff_documents d
               where d.file_path = storage.objects.name and not d.archived
                 and (d.audience = 'everyone' or d.staff_id = public.my_staff_id()))
  ));
