-- 2026-12-14 Training stages (Staff Portal v2.9.0)
-- Adds reset levels to each person's training for each game, and records who set
-- each level and when. Nothing is deleted and no existing training is lost:
--   * every "Can reset" tick becomes reset level 4 (Signed off: resets alone, no checks)
--   * every existing game master status (e.g. Trained) stays exactly as it is
--   * the old "Can reset" column stays and is kept in step automatically, so the
--     booking page's reset check keeps working (levels 3 and 4 count as can reset)
-- Also adds a "Played" level to the game master levels list in Settings.
--
-- Reset levels:
--   0 Not resetting yet
--   1 Resets with a supervisor
--   2 Resets alone, checked thoroughly after
--   3 Resets alone, spot checks
--   4 Signed off: resets alone, no checks

alter table public.staff_game_training
  add column if not exists reset_level smallint not null default 0,
  add column if not exists status_set_by uuid references public.staff(id) on delete set null,
  add column if not exists status_set_at timestamptz,
  add column if not exists reset_set_by uuid references public.staff(id) on delete set null,
  add column if not exists reset_set_at timestamptz;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'staff_game_training_reset_level_check') then
    alter table public.staff_game_training
      add constraint staff_game_training_reset_level_check check (reset_level between 0 and 4);
  end if;
end $$;

-- Carry the existing ticks across (before the trigger exists, so dates stay as they were)
update public.staff_game_training set reset_level = 4 where can_reset = true and reset_level = 0;
update public.staff_game_training
   set status_set_at = updated_at at time zone 'UTC'
 where coalesce(status, '') <> '' and status_set_at is null and updated_at is not null;
update public.staff_game_training
   set reset_set_at = updated_at at time zone 'UTC'
 where reset_level > 0 and reset_set_at is null and updated_at is not null;

-- Stamp who changed a level and when; keep can_reset in step with reset_level
create or replace function public.staff_game_training_stamp()
returns trigger language plpgsql security definer set search_path = public as $$
declare me uuid;
begin
  select id into me from public.staff where user_role_id = auth.uid() limit 1;
  if tg_op = 'INSERT' then
    if coalesce(new.reset_level, 0) = 0 and new.can_reset then new.reset_level := 4; end if;
    if coalesce(new.status, '') <> '' then new.status_set_at := now(); new.status_set_by := me; end if;
    if coalesce(new.reset_level, 0) > 0 then new.reset_set_at := now(); new.reset_set_by := me; end if;
  else
    if new.reset_level is distinct from old.reset_level then
      new.reset_set_at := now(); new.reset_set_by := me;
    elsif new.can_reset is distinct from old.can_reset then
      -- an older screen ticked or unticked "Can reset"
      new.reset_level := case when new.can_reset then 4 else 0 end;
      new.reset_set_at := now(); new.reset_set_by := me;
    end if;
    if coalesce(new.status, '') is distinct from coalesce(old.status, '') then
      new.status_set_at := now(); new.status_set_by := me;
    end if;
  end if;
  new.reset_level := coalesce(new.reset_level, 0);
  new.can_reset := new.reset_level >= 3;
  return new;
end $$;

drop trigger if exists staff_game_training_stamp on public.staff_game_training;
create trigger staff_game_training_stamp
  before insert or update on public.staff_game_training
  for each row execute function public.staff_game_training_stamp();

-- Add "Played" to the game master levels (only if it isn't there yet)
update public.settings
   set value = (value::jsonb || '[{"id":"played","label":"Played","emoji":"🎲","qualifies":false}]'::jsonb)::text
 where key = 'btb_training_statuses'
   and not (value::jsonb @> '[{"id":"played"}]'::jsonb);
