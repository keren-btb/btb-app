-- Undoes 2026-12-29_cube_words_faqs.sql.
begin;
update public.site_faqs set answer = replace(answer, 'same as three, or less than three for The Cube.', 'same as three.'), updated_at = now() where id = '4c62f659-9631-49f6-b2ed-2be325ee9654';
update public.site_faqs set answer = replace(answer, '3 players for one room (2 for The Cube), or 4', '3 players for one room, or 4'), updated_at = now() where id = 'bc0bf8eb-c929-41dd-9094-3c1a046bb8d2';
commit;
