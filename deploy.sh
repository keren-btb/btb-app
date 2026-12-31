#!/bin/sh
# deploy.sh — puts the app in its new home: staff pages in public_html/app/, customer pages in public_html/book/.
# Added 2026-12-14 to move the app out of /test/ (Keren chose: staff pages in /app/, customer pages in /book/).
#
# The server's copy of this repo is public_html/test. After every 'git pull' the server's hook
# (public_html/test/.git/hooks/post-merge) runs this file, with the line:
#     if [ -f deploy.sh ]; then sh deploy.sh; fi
# It only adds or replaces files, never deletes. (Hook line added on the server by Keren, 14 Dec 2026.) If cPanel's own Deploy is used instead, .cpanel.yml does the same copy.

cd "$(dirname "$0")" || exit 1
WEB="$(cd .. && pwd)"            # public_html (this repo lives in public_html/test)
APP="$WEB/app"
BOOK="$WEB/book"

# Customer pages (no login). Everything else that is a page is a staff page.
CUSTOMER_PAGES="booking_widget.html booking_widget_demo.html booking_widget_classic.html waiver.html invoice_view.html invoice_request.html game_wishlist_form.html"

# off = old /test/ links still open the pages in /test/.
# on  = old /test/ links forward to /app/ or /book/ (written into public_html/test/.htaccess below).
TEST_REDIRECTS=on

mkdir -p "$APP" "$BOOK"

# put: copies only the files that are new or different (added 1 Jan 2027). A plain cp gives every file today's date, so
# after each pull every phone and computer downloaded the whole app again, changed or not. Files that haven't changed
# now keep their date, and the browser keeps its copy. If the comparing fails for any reason, the file is copied.
put() {
  for last do :; done            # the last word is the folder to copy into
  for src do
    [ "$src" = "$last" ] && continue
    cmp -s "$src" "$last${src##*/}" 2>/dev/null || cp "$src" "$last"
  done
}

# ---- /book/: customer pages and what they load ----
put book/gift_voucher_request.html $CUSTOMER_PAGES "$BOOK/"
put btb_stepper.js btb_timepicker.js btb_icon.js btb_email_check.js btb_slide_times.js invoice_render.js manifest.json sw.js \
   apple-touch-icon.png icon-32.png invoice_letterhead.png "$BOOK/"
# The customer pages' own fonts (1 Jan 2027), so they don't wait for Google's
put font-*.woff2 "$BOOK/"
# The players' screen for the game guides (31 Dec 2026): no login. It's in /app/ too, for the window on the game master's computer.
put room_screen.html btb_room_screen.js "$BOOK/"

# ---- /app/: staff pages and everything they load ----
for f in *.html; do
  case " $CUSTOMER_PAGES gift_voucher_request.html " in
    *" $f "*) ;;                 # customer page (or the old voucher forwarder): not in /app/
    *) put "$f" "$APP/" ;;
  esac
done
put *.css *.js *.json *.png *.svg *.otf *.woff2 "$APP/"

# ---- /app/.htaccess: compression and caching, so the app opens faster (added 19 Dec 2026) ----
# Comes from app.htaccess in GitHub. Only written when /app/ has no .htaccess yet, or when the one there is
# the one this file wrote before (its first line starts '# BtB app speed'). Any other .htaccess is left alone.
if [ ! -f "$APP/.htaccess" ] || head -n 1 "$APP/.htaccess" | grep -q '^# BtB app speed'; then
  cp app.htaccess "$APP/.htaccess"
fi
# ---- /book/.htaccess: the same compression and caching for the customer pages (added 21 Dec 2026, side copy) ----
# The booking page is about 440 KB; squeezed it is about 115 KB, so it opens faster on phones. Same rule: only written
# when /book/ has no .htaccess yet, or when the one there is the one this file wrote before.
# From 27 Dec 2026 (security plan Option 2) /book/ gets book.htaccess: the same, minus the rule that stops staff pages
# being shown inside other sites, so the booking page still works inside the website. Falls back to app.htaccess.
if [ ! -f "$BOOK/.htaccess" ] || head -n 1 "$BOOK/.htaccess" | grep -q '^# BtB app speed'; then
  if [ -f book.htaccess ]; then cp book.htaccess "$BOOK/.htaccess"; else cp app.htaccess "$BOOK/.htaccess"; fi
fi

# ---- old /test/ links ----
if [ "$TEST_REDIRECTS" = "on" ]; then
  cat > .htaccess <<'HT'
# Written by deploy.sh (do not edit here; edit deploy.sh in GitHub). The app moved out of /test/ on 14 Dec 2026.
# Old links forward to the new home, with anything after the ? kept. Not in GitHub on purpose.
RedirectMatch 302 ^/test/?$ /app/btb_app.html
RedirectMatch 302 ^/test/(booking_widget|booking_widget_demo|booking_widget_classic|waiver|invoice_view|invoice_request|game_wishlist_form|gift_voucher_request)\.html$ /book/$1.html
RedirectMatch 302 ^/test/([A-Za-z0-9_]+\.html)$ /app/$1
# Code and notes in /test/ are not for the public (added 20 Dec 2026, full app test #43). Pages above still forward.
<FilesMatch "\.(ts|md|sh|yml|yaml|zip|kt|kts|py|gradle|properties|jar|bat|sql|txt)$">
  Require all denied
</FilesMatch>
RedirectMatch 404 ^/test/(edge-functions|sql|android|functions|btb-demo-files|manuals)(/.*)?$
# The server's git folder in /test/ is not for the public either (added 20 Dec 2026, app review).
RedirectMatch 404 ^/test/\.git(/.*)?$
HT
fi
