-- Undo for 2026-12-30_email_photos.sql. Put the old pages and btb-admin v36 back first.
-- This stops anyone opening the photos. It leaves the bucket, the files and the list of which email each went with,
-- because removing those can't be undone. Remove them by hand only if Keren says so.
drop policy if exists email_photos_read on storage.objects;
