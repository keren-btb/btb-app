The LIVE public website (btbescaperooms.co.nz, top of public_html).
Built from BtB-code/website files with:  SITE_BASE=/ SITE_URL=https://www.btbescaperooms.co.nz/ npx vite build
then copy dist/client/* here.

How it reaches the live site: the server's copy of this repo IS public_html/test, and it updates by
'git pull origin main' (not by cPanel Deploy, which hasn't run since July 2026, so .cpanel.yml does nothing).
A git hook on the server, public_html/test/.git/hooks/post-merge, copies index.html, site-text.json,
favicon.ico, assets/ and images/ from here into public_html after every pull. .htaccess is never copied.
2026-12-14: customer pages are moving to public_html/book/ (deploy.sh copies them). The Gift vouchers links in
assets/routes-*.js point at /book/gift_voucher_request.html; make the same change in the website source before rebuilding.
new-site/ is the test copy at /test/new-site/ (built with the default settings).
