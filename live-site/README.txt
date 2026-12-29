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
2026-12-14: the booking box now loads /book/booking_widget.html (the new-look page, which replaced booking_widget_demo.html).
In the website source, change the booking page base to /book/ and booking_widget_demo.html to booking_widget.html before rebuilding.
(booking_widget_demo.html still forwards to booking_widget.html, so an old build keeps working.)
2026-12-28: per-person prices say 'From' (room cards 'From $35 per person', room details 'From $35 per person (...)'), and a price for one says '1 player'.
Changed in the built file assets/index-UCO9uSpO.js; make the same change where the website source works out priceShort and price before rebuilding.
2026-12-29: "today's line", the teal box under the "home of curious minds" line (component TodayLine, with a copy of btb_open_today.js),
was added in the built file assets/routes-WawdxrL4.js. Add it to the website source before rebuilding. See the Technical guide.
