-- Adds the 'Room shut down' checklist type (run 8 Dec 2026)
alter table public.cl_templates drop constraint cl_templates_kind_check;
alter table public.cl_templates add constraint cl_templates_kind_check
  check (kind = any (array['reset','setup','shutdown','opening','closing','maintenance','owners','safety','other']));
