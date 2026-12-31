-- Undo for 2026-12-31_game_guide_edits.sql. Put game_guide.html 1.1.2 and task_hub.html 2.30.0 back first: the guides then show
-- their first words again. This turns editing off and leaves the table, so nothing anyone wrote is lost. Remove it by hand only if Keren says so.
revoke execute on function public.game_guide_edit(text, jsonb, jsonb) from authenticated;
revoke all on public.game_guide_edits from authenticated;
