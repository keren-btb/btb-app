-- 28 Dec 2026 (Keren): a first note about the time for the escape games that are hired out now (Overload, Mystery Travellers),
-- and The Cube's hire price follows its price for 4 players ($37 x 4 = $148 today; it was a fixed $120).
-- The Cube is NOT ticked as hired out. Both settings can be changed in BtB App > Settings > Initial Setup > Games.
-- Only adds two keys to btb_booking_config and changes The Cube's hire price (kept in two places). Does nothing if run again.
begin;
update settings set value = '{"hireNotes":{"g_hire_overload":"Allow a bit longer, as it depends on when you use your clues.","g_hire_mysterytrav":"Allow a bit longer, as it depends on when you use your clues."},"hirePricePlayers":{"g_hire_cube":4},' || substr(value, 2)
  where key = 'btb_booking_config' and not (value::jsonb ? 'hireNotes') and not (value::jsonb ? 'hirePricePlayers');
update settings set value = regexp_replace(value, '("id":"g_hire_cube"[^{}]*"hirePrice":)120([,}])', '\1148\2') where key = 'btb_games';
update games set hire_price = 148 where id = 'g_hire_cube' and hire_price = 120;
commit;
-- To undo: hirePrice 148 back to 120 in both places, and take hireNotes and hirePricePlayers out of btb_booking_config.
