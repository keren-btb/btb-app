-- 19 Dec 2026: blank checklists for The Cube and Pirate Chest (Keren asked; she will add the items herself in
-- Task Hub > Checklists). Each room gets a set-up (before every game) and a reset (after every game).
-- With no items they make no jobs and (btb_app 16.8.0+) show no tags; once items are added they work like the other rooms.
-- Safe to run twice: skips a checklist that already exists with the same name.
insert into cl_templates (name, kind, area_id, assign_mode, trigger, description, active, sort_order)
select v.name, v.kind, a.id, 'anyone', v.trigger, v.description, true, 0
from (values
  ('The Cube set-up',    'setup', 'g_hire_cube',        'before_booking', 'Set up The Cube before each game. Items to be added.'),
  ('The Cube reset',     'reset', 'g_hire_cube',        'after_booking',  'Reset The Cube after each game. Items to be added.'),
  ('Pirate Chest set-up','setup', 'g_hire_piratechest', 'before_booking', 'Set up Pirate Chest before each game. Items to be added.'),
  ('Pirate Chest reset', 'reset', 'g_hire_piratechest', 'after_booking',  'Reset Pirate Chest after each game. Items to be added.')
) as v(name, kind, game_id, trigger, description)
join cl_areas a on a.game_id = v.game_id and a.active
where not exists (select 1 from cl_templates t where t.name = v.name);
