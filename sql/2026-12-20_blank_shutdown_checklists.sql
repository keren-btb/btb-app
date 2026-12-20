-- 20 Dec 2026, Keren's Option A: blank shut-down checklists for the rooms that had none.
-- Blank checklists never become jobs (Task Hub skips templates with no items); add items in Task Hub > Settings.
insert into cl_templates (kind,name,active,area_id,trigger,sort_order,assign_mode,description)
select 'shutdown','Shut down '||a.name,true,a.id,'after_booking',0,'anyone','Shut down '||a.name||' after a game when the next game is more than 30 minutes away, and at the end of the day. Items to be added.'
from cl_areas a where a.active and a.name in ('Gregg in the Box','Sherlock','The Cube','Pirate Chest')
and not exists (select 1 from cl_templates t where t.area_id=a.id and t.kind='shutdown');
