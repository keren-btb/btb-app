-- Edit button in the game guide (31 Dec 2026). Keren: "Joolz is doing this play and reset lists. How does she edit?" / "Yes, build it".
-- Run this BEFORE the pages go up. Only adds things: nothing existing is changed, and no guide is touched.
-- Owners, admins and managers can change the wording, answers and "Please check" notes of a game's steps, and its reset list.
-- What they change is kept here, beside the guide, never inside it. So the first words are always still there, and loading
-- a newer guide file keeps the changes. No row is ever deleted: '{}' means "back to how the guide has it".
-- Nothing here is in GitHub: the changes can hold answers (this repo is public).

-- one row per thing changed. key: N.<step id> | GR.<group id> | R.<reset step id> | R.w (words at the top) | R.order
create table if not exists public.game_guide_edits (
  id         text generated always as (game_id || ' ' || key) stored,
  game_id    text not null references public.game_guides(game_id) on delete cascade,
  key        text not null,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (game_id, key)
);
alter table public.game_guide_edits enable row level security;
revoke all on public.game_guide_edits from anon, authenticated;
grant select on public.game_guide_edits to authenticated;
drop policy if exists game_guide_edits_read on public.game_guide_edits;
create policy game_guide_edits_read on public.game_guide_edits for select to authenticated using ((select public.is_staff()));

-- who changed what, with the words before and after, is in the Activity log (owners only)
drop trigger if exists zz_activity_log on public.game_guide_edits;
create trigger zz_activity_log after insert or update or delete on public.game_guide_edits for each row execute function public.log_activity();

-- save one or more changes together, all or none. p_was is what this screen had for each key: if someone else has changed
-- one of them since, nothing is saved and the answer is ok:false, with what is there now.
create or replace function public.game_guide_edit(p_game text, p_set jsonb, p_was jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare k text; v jsonb; now_v jsonb; clash boolean := false;
begin
  if not (coalesce(public.is_admin_or_manager(), false) or coalesce(public.is_owner(), false)) then
    raise exception 'Only an owner, admin or manager can edit a game guide';
  end if;
  if jsonb_typeof(p_set) is distinct from 'object' or p_set = '{}'::jsonb then raise exception 'Nothing to save'; end if;
  if pg_column_size(p_set) > 60000 then raise exception 'That is too long to save'; end if;
  -- one save at a time for each game
  perform 1 from public.game_guides where game_id = p_game for update;
  if not found then raise exception 'That game has no guide'; end if;
  for k, v in select * from jsonb_each(p_set) loop
    if k !~ '^(N|GR|R)\.[A-Za-z0-9_-]{1,60}$' then raise exception 'Unknown part'; end if;
    if jsonb_typeof(v) is distinct from (case when k = 'R.order' and v <> '{}'::jsonb then 'array' else 'object' end) then raise exception 'Wrong kind of value'; end if;
    select e.value into now_v from public.game_guide_edits e where e.game_id = p_game and e.key = k;
    if coalesce(now_v, '{}'::jsonb) is distinct from coalesce(p_was->k, '{}'::jsonb) then clash := true; end if;
    now_v := null;
  end loop;
  if not clash then
    insert into public.game_guide_edits as e (game_id, key, value) select p_game, x.key, x.value from jsonb_each(p_set) x
    on conflict (game_id, key) do update set value = excluded.value, updated_at = now() where e.value is distinct from excluded.value;
  end if;
  return jsonb_build_object('ok', not clash, 'edits',
    (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from public.game_guide_edits e where e.game_id = p_game));
end $$;
revoke all on function public.game_guide_edit(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.game_guide_edit(text, jsonb, jsonb) to authenticated;
