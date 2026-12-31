-- Undo for 2027-01-01_game_guide_hints.sql: any staff login can change hints again, and the new function is turned off. No hint is lost.
revoke execute on function public.game_guide_hint(text, text, text, text, text, jsonb, text) from authenticated;
create or replace function public.game_guide_save(p_game text, p_part text, p_key text, p_value jsonb) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  if pg_column_size(p_value) > 60000 then raise exception 'That is too long to save'; end if;
  if p_part = 'look' then update public.game_guides set look = p_value, updated_at = now() where game_id = p_game;
  elsif p_part = 'words' then update public.game_guides set words = words || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  elsif p_part = 'own' then update public.game_guides set own = own || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  elsif p_part = 'pics' then update public.game_guides set pics = pics || jsonb_build_object(p_key, p_value), updated_at = now() where game_id = p_game;
  else raise exception 'Unknown part'; end if;
  return found;
end $$;
