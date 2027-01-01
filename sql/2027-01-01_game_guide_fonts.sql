-- 1 Jan 2027, Keren: "i like the fonts you have already, but i want to be able to upload a new font"
-- Lets font files into the private game-guides store, beside the pictures and videos it already takes. Who can add files stays the same.
-- Run this before the pages go up (game_guide 1.15.0). Safe to run twice. Undo: 2027-01-01_game_guide_fonts_undo.sql
update storage.buckets set allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','font/ttf','font/otf','font/woff','font/woff2']
where id = 'game-guides';
