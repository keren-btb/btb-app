-- Undo for 2027-01-01_game_guide_fonts.sql: no new font files. Fonts already there stay and keep working.
update storage.buckets set allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']
where id = 'game-guides';
