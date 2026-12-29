-- Website questions and answers: The Cube costs less for two than for three (29 Dec 2026, Keren: the price in the app is right).
-- Each answer changes only if it still reads exactly as it did on 29 Dec 2026, so a later edit is never written over.
begin;
update public.site_faqs set answer = replace(answer, 'a booking for two costs the same as three.', 'a booking for two costs the same as three, or less than three for The Cube.'), updated_at = now()
 where id = '4c62f659-9631-49f6-b2ed-2be325ee9654' and answer like '%That works too: a booking for two costs the same as three.';
update public.site_faqs set answer = replace(answer, '3 players for one room, or 4 players per room', '3 players for one room (2 for The Cube), or 4 players per room'), updated_at = now()
 where id = 'bc0bf8eb-c929-41dd-9094-3c1a046bb8d2' and answer like '%down to a minimum: 3 players for one room, or 4 players per room%';
commit;
