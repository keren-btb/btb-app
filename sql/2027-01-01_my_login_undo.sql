-- Undo for 2027-01-01_my_login.sql. The pages go back to asking btb-admin by themselves.
drop function if exists public.my_login();
notify pgrst, 'reload schema';
