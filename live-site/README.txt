The LIVE public website (btbescaperooms.co.nz, top of public_html).
Built from BtB-code/website files with:  SITE_BASE=/ SITE_URL=https://www.btbescaperooms.co.nz/ npx vite build
then copy dist/client/* here. .cpanel.yml copies this folder's contents into public_html on every push.
.htaccess is deliberately NOT copied (the one already on the server is kept, in case cPanel added its own lines).
new-site/ is the test copy at /test/new-site/ (built with the default settings).
