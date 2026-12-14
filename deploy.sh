#!/bin/sh
# deploy.sh — copies the customer pages into public_html/book/ (and, later, the staff pages into public_html/app/).
# Added 2026-12-14 to move the app out of /test/ (Keren chose: staff pages in /app/, customer pages in /book/).
#
# The server's copy of this repo is public_html/test. After every 'git pull' the server's hook
# (public_html/test/.git/hooks/post-merge) runs this file, with the line:
#     if [ -f deploy.sh ]; then sh deploy.sh; fi
# It only adds or replaces files, never deletes. (Hook line added on the server by Keren, 14 Dec 2026.) If cPanel's own Deploy is used instead, .cpanel.yml does the same copy.

cd "$(dirname "$0")" || exit 1
WEB="$(cd .. && pwd)"            # public_html (this repo lives in public_html/test)
BOOK="$WEB/book"

mkdir -p "$BOOK"
# Customer pages
cp book/gift_voucher_request.html "$BOOK/"
# What those pages load
cp btb_stepper.js manifest.json sw.js apple-touch-icon.png "$BOOK/"
