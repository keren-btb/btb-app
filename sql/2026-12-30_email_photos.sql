-- Photos in emails to customers (30 Dec 2026). Keren: "Can you make the app able to send photos".
-- Run this first, then deploy btb-admin v37, then put the pages up.
-- 1. Each sent email can list the photos that went with it.
-- 2. A private storage bucket for them. Only btb-admin (the server) can add or remove files: there is no policy for that.
-- 3. A login can open a photo only when it can see the message it went with, so every limit on messages
--    (own games, the front desk's days, the past customer lock) holds for the photos too.
alter table public.client_interactions add column if not exists photo_paths text[];
comment on column public.client_interactions.photo_paths is 'Photos sent with this email: files in the private email-photos bucket, named <message id>/<n>.jpg';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('email-photos', 'email-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists email_photos_read on storage.objects;
create policy email_photos_read on storage.objects for select to authenticated
using (
  bucket_id = 'email-photos'
  and exists (
    select 1 from public.client_interactions i
    where i.id::text = split_part(objects.name, '/', 1)
      and objects.name = any (i.photo_paths)
  )
);
