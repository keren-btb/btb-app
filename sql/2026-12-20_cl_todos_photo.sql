-- Task Hub v2.14.0 (20 Dec 2026, Keren's yes "yes add photo"): a to-do can have one photo.
-- APPLIED in Supabase 20 Dec 2026. Photos go in the task-photos storage bucket (staff only), under todos/.
alter table public.cl_todos add column if not exists photo_path text;
comment on column public.cl_todos.photo_path is 'Path of the to-do''s photo in the task-photos storage bucket (Task Hub v2.14.0).';
