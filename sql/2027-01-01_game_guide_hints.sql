-- 1 Jan 2027, Keren: "All gamemasters can add clues & save to list. Only owners/managers can delete clue - others can mark as wanting to delete."
-- Run this before the pages go up (game_guide 1.9.0, control_room 41). Safe to run twice. Undo: 2027-01-01_game_guide_hints_undo.sql

-- all staff: add one hint or picture clue to a list, reword one they added themselves, or mark one for deleting. It never takes anything out.
-- (Keren: "gamemasters can reword their own hints", "and i want to see who added the hints")
-- own.<puzzle> = [words], own["b:<puzzle>"] = {words: title}, own["x:<puzzle>"] = {words or picture: who marked it}, own["w:<puzzle>"] = {words: {u: login, n: name}} who added it, words["~look"] = {words: look}
create or replace function public.game_guide_hint(p_game text, p_do text, p_k text, p_text text, p_name text default '', p_look jsonb default null, p_old text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare g public.game_guides%rowtype; a jsonb; o jsonb; who text; boss boolean := coalesce(public.is_admin_or_manager(), false) or coalesce(public.is_owner(), false);
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  if p_k is null or p_k !~ '^[A-Za-z0-9_-]{1,60}$' then raise exception 'Unknown puzzle'; end if;
  if coalesce(btrim(p_text), '') = '' or length(p_text) > 2000 or length(coalesce(p_name, '')) > 80 then raise exception 'Those words are empty or too long'; end if;
  if p_look is not null and (jsonb_typeof(p_look) <> 'object' or pg_column_size(p_look) > 500) then raise exception 'Wrong kind of look'; end if;
  select * into g from public.game_guides where game_id = p_game for update; -- one at a time, so two people adding at once both keep theirs
  if not found then raise exception 'That game has no guide'; end if;
  select name into who from public.staff where user_role_id = auth.uid() limit 1;
  if not boss then p_look := p_look - 'pin'; end if; -- what sits on the teal bar is for owners, admins and managers to choose
  if p_do = 'add' then
    a := case when jsonb_typeof(g.own->p_k) = 'array' then g.own->p_k else '[]'::jsonb end;
    if not a @> jsonb_build_array(p_text) then
      if jsonb_array_length(a) >= 200 then raise exception 'That list is full'; end if;
      g.own := g.own || jsonb_build_object(p_k, a || jsonb_build_array(p_text));
      g.own := g.own || jsonb_build_object('w:' || p_k, coalesce(g.own->('w:' || p_k), '{}'::jsonb) || jsonb_build_object(p_text, jsonb_build_object('u', auth.uid(), 'n', coalesce(who, 'Staff'))));
    elsif not boss then p_name := ''; p_look := null; -- already there: its title and look stay as they are
    end if;
    if not boss and g.words->'~look' ? p_text then p_look := null; end if;
    if coalesce(p_name, '') <> '' then
      g.own := g.own || jsonb_build_object('b:' || p_k, coalesce(g.own->('b:' || p_k), '{}'::jsonb) || jsonb_build_object(p_text, p_name));
    end if;
    if p_look is not null and p_look <> '{}'::jsonb then
      g.words := g.words || jsonb_build_object('~look', coalesce(g.words->'~look', '{}'::jsonb) || jsonb_build_object(p_text, p_look));
    end if;
  elsif p_do = 'edit' then
    a := case when jsonb_typeof(g.own->p_k) = 'array' then g.own->p_k else '[]'::jsonb end;
    if p_old is null or not a @> jsonb_build_array(p_old) then raise exception 'That hint is not there any more'; end if;
    if not boss and (g.own->('w:' || p_k)->p_old->>'u') is distinct from auth.uid()::text then raise exception 'You can only reword a hint you added'; end if;
    if p_text <> p_old and a @> jsonb_build_array(p_text) then raise exception 'Another hint already says that'; end if;
    g.own := g.own || jsonb_build_object(p_k, (select jsonb_agg(case when e = to_jsonb(p_old) then to_jsonb(p_text) else e end order by n) from jsonb_array_elements(a) with ordinality x(e, n)));
    g.own := g.own || jsonb_build_object('b:' || p_k, (coalesce(g.own->('b:' || p_k), '{}'::jsonb) - p_old) || case when coalesce(p_name, '') = '' then '{}'::jsonb else jsonb_build_object(p_text, p_name) end);
    -- who added it and who asked to delete it go with it
    for who in select unnest(array['w:', 'x:']) loop
      o := g.own->(who || p_k);
      if o ? p_old then g.own := g.own || jsonb_build_object(who || p_k, (o - p_old) || jsonb_build_object(p_text, o->p_old)); end if;
    end loop;
    o := coalesce(g.words->'~look', '{}'::jsonb);
    if not boss and o->p_old ? 'pin' then p_look := coalesce(p_look, '{}'::jsonb) || jsonb_build_object('pin', o->p_old->'pin'); end if;
    if o ? p_old or coalesce(p_look, '{}'::jsonb) <> '{}'::jsonb then
      g.words := g.words || jsonb_build_object('~look', (o - p_old) || case when coalesce(p_look, '{}'::jsonb) = '{}'::jsonb then '{}'::jsonb else jsonb_build_object(p_text, p_look) end);
    end if;
  elsif p_do = 'pic' then
    if p_text !~ '^[A-Za-z0-9_-]+/[A-Za-z0-9_.-]{3,120}$' or p_text like '%..%' or split_part(p_text, '/', 1) <> p_game then raise exception 'Unknown picture'; end if;
    a := case when jsonb_typeof(g.pics->p_k) = 'array' then g.pics->p_k else '[]'::jsonb end;
    if not a @> jsonb_build_array(p_text) then
      if jsonb_array_length(a) >= 200 then raise exception 'That list is full'; end if;
      g.pics := g.pics || jsonb_build_object(p_k, a || jsonb_build_array(p_text));
    end if;
  elsif p_do = 'mark' then
    g.own := g.own || jsonb_build_object('x:' || p_k, coalesce(g.own->('x:' || p_k), '{}'::jsonb) || jsonb_build_object(p_text, coalesce(who, 'Staff')));
  elsif p_do = 'unmark' then
    g.own := g.own || jsonb_build_object('x:' || p_k, coalesce(g.own->('x:' || p_k), '{}'::jsonb) - p_text);
  else raise exception 'Unknown change'; end if;
  if pg_column_size(g.own) > 400000 or pg_column_size(g.words) > 400000 then raise exception 'That guide is full'; end if;
  update public.game_guides set own = g.own, words = g.words, pics = g.pics, updated_at = now() where game_id = p_game;
  return jsonb_build_object('own', coalesce(g.own->p_k, '[]'::jsonb), 'names', coalesce(g.own->('b:' || p_k), '{}'::jsonb), 'marks', coalesce(g.own->('x:' || p_k), '{}'::jsonb), 'who', coalesce(g.own->('w:' || p_k), '{}'::jsonb));
end $$;
revoke all on function public.game_guide_hint(text, text, text, text, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.game_guide_hint(text, text, text, text, text, jsonb, text) to authenticated;

-- changing or taking out what is there: owners, admins and managers only. How the players' screen looks stays open to all staff
create or replace function public.game_guide_save(p_game text, p_part text, p_key text, p_value jsonb) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare who text;
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  if p_part <> 'look' and not (coalesce(public.is_admin_or_manager(), false) or coalesce(public.is_owner(), false)) then
    raise exception 'Only an owner, admin or manager can change this';
  end if;
  if pg_column_size(p_value) > 60000 then raise exception 'That is too long to save'; end if;
  if p_part = 'look' then update public.game_guides set look = p_value, updated_at = now() where game_id = p_game;
  elsif p_part = 'words' then update public.game_guides set words = words || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  elsif p_part = 'own' then
    -- a list of hints: note who added the new ones
    if jsonb_typeof(p_value) = 'array' and p_key not like '%:%' then
      select name into who from public.staff where user_role_id = auth.uid() limit 1;
      update public.game_guides g set own = g.own || jsonb_build_object('w:' || p_key, coalesce((select jsonb_object_agg(t, jsonb_build_object('u', auth.uid(), 'n', coalesce(who, 'Staff')))
        from jsonb_array_elements_text(p_value) t where not coalesce(g.own->p_key, '[]'::jsonb) @> jsonb_build_array(t)), '{}'::jsonb) || coalesce(g.own->('w:' || p_key), '{}'::jsonb)) where g.game_id = p_game;
    end if;
    update public.game_guides set own = own || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  elsif p_part = 'pics' then update public.game_guides set pics = pics || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  else raise exception 'Unknown part'; end if;
  return found;
end $$;
