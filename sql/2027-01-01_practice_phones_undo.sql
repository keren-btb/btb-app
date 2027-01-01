-- Undo for 2027-01-01_practice_phones.sql. Only practice codes go with it: no game, booking or guide is touched.
begin;
drop function if exists public.room_practice_get(text, bigint);
drop function if exists public.room_practice_seen(text);
drop function if exists public.room_practice_send(text, jsonb, numeric, boolean);
drop function if exists public.room_practice_key(text);
drop table if exists public.room_practice;
commit;
