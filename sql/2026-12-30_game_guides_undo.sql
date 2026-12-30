-- Undo for 2026-12-30_game_guides.sql. Put the old control_room.html back first.
-- Turns the guide and the players' screens off. It leaves the tables, the files and every game's times,
-- because removing those can't be undone. Remove them by hand only if Keren says so.
revoke execute on function public.room_screen_start(), public.room_screen_get(uuid, uuid, bigint) from anon, authenticated;
revoke execute on function public.room_screen_link(text, text), public.room_screen_list(text), public.room_screen_unlink(uuid),
  public.room_screen_send(text, uuid, jsonb), public.game_guide_save(text, text, text, jsonb),
  public.game_guide_load(text, text, jsonb) from authenticated;
revoke all on public.game_guides, public.game_guide_runs from authenticated;
drop policy if exists game_guides_files_read on storage.objects;
drop policy if exists game_guides_files_add on storage.objects;
drop policy if exists game_guides_files_change on storage.objects;
