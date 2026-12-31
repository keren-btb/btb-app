# BtB App — Technical guide

For owners and whoever looks after the code. No passwords or keys are kept in this guide. Last checked 20 Dec 2026.

## How it fits together

### The pieces
- Web pages: plain HTML files with their own CSS and JavaScript (no build step), in the GitHub repo keren-btb/btb-app.
- Database, logins, file storage and server code: Supabase project "BtB Booking & Staff system" (dcksohetvlonijtcbjwe).
- Email: Resend, sending from @mail.btbescaperooms.co.nz. Inbound customer email comes in through the btb-inbound-email function.
- Hosting: Crazy Domains cPanel. The repo's copy on the server is public_html/test.
- Backup copy: Cloudflare Pages project btb-app (btb-app.pages.dev), built from main on every push (the "Cloudflare Pages" check on each commit in GitHub). Pages are under /test/, e.g. btb-app.pages.dev/test/btb_app.html. It uses the same Supabase project, so it helps when the Crazy Domains server is down, not when Supabase or the shop's internet is down. It also runs functions/api/booking-fallback.js (checked 29 Dec 2026: the check passed on 4a9d2b1 and the 29 Dec btb_todo_jobs.js was being served).
- Public website: live-site/ (built copy) and new-site/ (test copy); source is in a separate website repo.
- Nightly database backup: the private keren-btb/btb-backups repo. It does not include edge function code; that code is saved in edge-functions/ here.

### How a change goes live
- Changes are pushed to GitHub; Keren pulls in GitHub Desktop; the server pulls, and its post-merge hook runs deploy.sh.
- deploy.sh copies staff pages and every .css .js .json .png .svg .otf into public_html/app/, and customer pages into public_html/book/. It only adds or replaces files, never deletes. From 1 Jan 2027 its put() copies only the files that are new or different, so an unchanged file keeps its date and phones and computers keep the copy they have; before, every pull made everyone download the whole app again.
- With TEST_REDIRECTS=on, deploy.sh writes public_html/test/.htaccess so old /test/ page links forward (302) to /app/ or /book/.
- Customer pages (in /book/): booking_widget.html, booking_widget_classic.html, booking_widget_demo.html (forwards), waiver.html, invoice_view.html, invoice_request.html, game_wishlist_form.html, gift_voucher_request.html (source book/gift_voucher_request.html).
- Edge functions and SQL are applied in Supabase separately; a file in GitHub does not change Supabase by itself.

### The Android widget app (android/, v1.7.0, 29 Dec 2026)
- Kotlin with Jetpack Glance. .github/workflows/android.yml builds it when android/ changes on main and puts the .apk on the Releases page. Without the BTB_SIGNING_SEED secret it is a test build: uninstall the old one before installing the next.
- Updates: Sync.schedule (WorkManager, every 15 minutes, needs internet). Separately, Android calls onUpdate every 30 minutes (updatePeriodMillis), which redraws the widget from saved data and asks for a catch-up. So OUT OF DATE can show even while the phone keeps the app offline.
- Tomorrow (v1.7.0): each update reads two days. Snapshot.day(date) gives the saved list for a date, so after midnight last night's "tomorrow" shows as today (marked OUT OF DATE) until the next update. Day.isOver decides when tomorrow goes on top. The Needs you numbers are still for today.
- Snapshot.isOld: over 60 minutes since the last good update, or another day. "as at Tue 10:22am" is always written with the day, so it stays true if the phone stops redrawing the widget altogether. No text on a widget may depend on being redrawn on time (no countdowns).
- The arrow and the OUT OF DATE bar open RefreshActivity, a small box that fetches while it is on screen. Before 1.6.0 the arrow asked for background work, which Android keeps offline for apps it rates as rarely used.
- Glance keeps a widget "live" for under a minute after drawing it and does not run provideGlance again in that time, so the content reads Store.changes; call Store.redraw() before updating.
- Widget sign-in › Phone check shows the last try and why it failed, the battery setting, and Android's background level for the app.
- Why Keren's widget stopped on 29 Dec 2026: its requests stopped reaching the database after 10:22am while the login and database were fine, so the phone was not letting the app run or go online. Which phone setting did it is not proven. Two things gave the same result on an Android 15 emulator, and 1.6.0 recovers from both with one tap: the app's background internet blocked, and the app stopped by the phone then opened again (the old arrow stays dead).

### Version numbers
- Every page has a BUILD_VERSION constant. Keep notes about changes out of the page, because every phone downloads them: they go in VERSIONS.md. The older notes that used to sit inside 20 pages are in manuals/page-history.md, word for word (1 Jan 2027).
- VERSIONS.md is the version log for every file, newest first.
- btb_app.css is versioned by the ?v= on its link in btb_app.html; bump it when the CSS changes.
- btb_update_check.js shows a Reload bar when the live BUILD_VERSION differs. From 1.1.0 (1 Jan 2027) it asks the website whether the page has changed since this device's copy, instead of downloading the whole page a second time at every opening.
- Use the same ?v= number for a shared script on every page. A different number is a different file to the browser, so it is downloaded again.

## Pages

### Staff pages (/app/)
- btb_app.html: calendar, bookings, packages, hires, quick book, settings. Opens with ?date=YYYY-MM-DD, ?date=…&booking=<id>, ?book_client=<id>[&package=1], ?quick=<game>&time=HH:MM&from=front_desk.
- staff_portal.html: Home, My week, My hours, My profile, My documents, Game wishlist, Roster, Timesheets, Staff (People, Training, Logins & access).
- pos.html: sell screen, bookings payments, vouchers, sales snapshot. Opens with ?booking=&date=, ?from=front_desk, ?cat=, ?product=.
- pos.html sizes (POS 1.14.0, 29 Dec 2026): phone sizes are in one block, @media(max-width:600px), at the end of the first style tag; nothing wider changes. An Android phone set to bigger text makes the words bigger but not the boxes, so test phone changes at 125% text as well as 100%. .psa-grid has grid-auto-rows:max-content at every size, so a tile with a long name grows instead of its price hanging out.
- front_desk.html: front counter touch screen (own login, privacy code, 30-second refresh).
- control_room.html: live game timers and session log. Opens with ?date=&booking=.
- game_guide.html v1.9.0 (1 Jan 2027: teal bar, sounds, running and editing apart, see Who can change hints, and sounds below), v1.8.0 (1 Jan 2027: hint slides, titles, Excel, time left, own looks, text area, photos and boxes; see Hints, looks and photos below), v1.7.0 (1 Jan 2027: tap() waits 0.3 seconds to tell one click on a timer, startStop(), from a double click, swap; there is no start and pause button; .tkb is the tick box on a puzzle, data-mk marks one step and data-mg every step left in a set; --hh is the height of the top part that stays, so Look inside scrolls to just under it), v1.6.0 (1 Jan 2027: wordSize() measures how much a phone enlarges words and sets --t (word size, .88 of a computer's) and --i (typing boxes, never under 16px on an iPhone), both unset on a computer; S.nw in game_guide_runs.state holds the nudges typed in that game, {k: puzzle or all, m: words, n: short name, d: y kept or n not kept}, and review() asks at the end), v1.5.0 (31 Dec 2026: phone layout, all in one block, @media(max-width:560px); .lg shows only on wider screens and .sm only on phones; .cols, .boxcol and .nextcol are display:contents there, so order sets what comes first; the picture's width comes from --ar and the screen height), v1.4.0 (31 Dec 2026: practice, see Practising with a game guide), v1.3.0 (31 Dec 2026: see Players' phones, small pictures and short names), v1.2.0 (31 Dec 2026: owners, admins and managers can edit the steps and the reset list, see Editing a game guide), v1.1.2 (31 Dec 2026; the reset list is `guide.R` in game_guides, `{w, s:[[title, photo, [jobs], [still to check]]]}`, and its ticks are `rs` in game_guide_runs.state. From task_hub 2.30.0 a reset run opened in full mode shows guide.R for its game above the template's own items (guideList(), guideHtml(), guideTick()), with the same ticks. A "not written here yet" heading is hidden then): the game master's guide, in a frame over Control Room. room_screen.html v1.0.0: the players' screen, no login. See Game guide and players' screen.
- task_hub.html: checklists, room board, issues, health and safety, to-dos, cash-ups. From 2.14 (20 Dec 2026; task_hub_try.html now just forwards to task_hub.html) a screen 760px wide or less gets the phone layout (home tiles, navy bar with Back, colour-square rooms, big + New task); wider screens keep the left menu and top tabs. roomList() works out each room's state once; rbPanelHtml() draws the navy panel of room circles for both the phone Rooms page and, from 2.19.0, the computer's Today page (renderRoomBoard), and openRoomSheet() shows a room's buttons (a bottom sheet on a phone, a centred pop-up on a wider screen). From 2.29.0 dayLists() picks today's Opening and Close of Day runs (by kind) and dayListsHtml() draws them at the top of that panel; renderToday() leaves them out of Today's jobs on a computer. renderPicker() (Start a checklist) draws each group as a closed details element, opened when searching. The old room cards (a._card) are still worked out but no longer shown. Partly done room checklists (2.17.0): Stop here adds a note line starting ⏸ (who, when, what's left) and Carry on adds one starting ▶; a run counts as partly done when its last note line starts ⏸ or its last answer is 20+ minutes old (runProg from cl_answers).
- clients.html (computer), clients_mobile.html (phone, "Client Inbox"), client_profile.html: client records, history, to-dos, emails. clients.html?client=ID opens one client.
- reports.html, invoices.html, receipt_capture.html (own manifest_receipts.json; from v1.3.0, 24 Dec 2026, Keren's Option D look, Big and simple: Nunito font, cream page, the New form is five steps held in formStep/editMode with finished steps folded; no GST boxes, but receipts.gst_* are still saved as before and filled from the last receipt at the same shop; v1.3.1 made it smaller with a one-line top bar and moved category onto each item, v1.3.2 made New / Receipts / Check plain underlined tabs: chips are LINE_TYPES plus receipt_categories, + New adds one, saved on receipt_lines.category), activity_log.html (?who=Name), smart_devices.html, site_rooms.html, site_faqs.html, site_reviews.html, shift_offer.html, help.html (this guide).
- Opening speed (btb_app 16.17.0): a small script at the top of btb_app.html (window.btbEarly) asks for the bookings, settings, games, staff, shift times, meetings, group requests and invoices while the page is still loading, and renews the login first if it has under 5 minutes left. window.fetch hands each answer over once (takeEarly) when the page asks for the same address with the same login within 30 seconds; anything else is asked for normally. If you change one of those addresses in the page, change it at the top as well (if not, it still works but asks twice). loadCalendarExtras() loads the room tags and Played before after the calendar shows. Training and products load last (lateLoaded); Settings panels wait for them. The new look's styles (btb_calendar_new.css) are preloaded in the same script, and build() in btb_calendar_new.js covers the calendar until they are in, for 5 seconds at most (v1.1.2); keep the ?v= there the same as VERSION in btb_calendar_new.js.

### Quicker to open (1 Jan 2027, btb_role.js 1.0.0, btb_update_check.js 1.1.0, control_room 40, clients 1.5.48, clients_mobile 1.3.41)
Nothing on any page was taken away, and the rules on who may see what are the same.
- btb_role.js is the first script on every staff page and on Help. The page, btb_access.js, btb_nav.js and btb_help.js each asked btb-admin "who is this login?" (get_my_role), 3 to 5 times an opening at about half a second each. It catches that one request in window.fetch, asks once, and shares the answer for 20 seconds with the same login only. An answer that isn't OK is never shared. A new staff page should load it too, before any other script.
- It asks the database function my_login() first (sql/2027-01-01_my_login.sql), and btb-admin if that isn't there, refuses, or takes over 2.5 seconds. my_login() takes nothing in and gives back only the caller's own user_roles row, and nothing for a login that has been signed out or archived. The pages work with or without it.
- Clients and Client Inbox show the list without waiting for the email templates, and Clients only loads everything a second time when it really tidied up an unfinished booking.
- Control Room's Tailwind styles are ready-made in control_room_tw.css. The page used to load a script from cdn.tailwindcss.com that worked them out on the device every time. **After adding or changing a class="..." in control_room.html or a script it loads, run `sh tools/control-room-styles.sh` and raise ?v= on its link**, or the new class does nothing. `--check` says whether it is up to date. It needs npx (Tailwind 3.4.17).
- Fonts for booking_widget, gift voucher request, waiver, game wishlist and receipts are our own files, font-*.woff2 (licences in font-licences.txt), copied to /app/ and /book/ by deploy.sh. If one is missing the browser gets Google's. booking_widget_classic still uses Google's.
- Measured with made-up data of the real size, on a phone-like connection (9 Mbps) and a slow phone: opening again took Clients 1.1 to 0.4 seconds, Client Inbox 0.9 to 0.4, Reports 1.2 to 0.5, Staff Portal 1.7 to 1.2, Front desk 0.9 to 0.6. The calendar, POS and Task Hub show at about the same moment but download about a tenth as much (calendar 171 to 20 KB). Reports, Staff Portal and Front desk need my_login() for all of that gain.

### Customer pages (/book/)
- booking_widget.html v1.8.15: the booking page. ?check=1 is the staff Slot checker; ?game=&date=&time=&locked=1 is a locked booking link.
- Load failures (v1.8.11): settings, staff times and bookings load through loadWithRetry(): up to 4 tries, 1, 2 then 4 seconds apart, 12 seconds allowed per try, no new try after 15 seconds. So the message comes after about 8 seconds with no connection and about 25 when nothing answers. It retries dropped connections, timeouts and 5xx, 408 and 429 answers, not other 4xx. Only reads use it; never use it for a POST. If every try fails: settings show the backup request form, and staff times or bookings show the red "We couldn't check which times are free" banner with Try again and the phone number. Only then is an error logged (Settings › Errors). Until timesReady is true, getSlotStatus gives "call" and the time lists show "Checking which times are free"; they redraw by themselves. The check just before a booking is saved uses QUICK_LOAD (2 tries). The save itself is never repeated.
- Owner-opened days (v1.8.7): a weekday closed in Opening hours with no slot times of its own (Sunday, Monday) is offered on a date when an owner (view public_staff_owners: staff ids only) has My Week free time; times come from the nearest open day's slot times (Monday uses Tuesday's, Sunday uses Saturday's) and must fit inside the owner's free time. On those days only owners and rostered staff count (no Request from casuals' free times, no shift-overrun Call us). If public_staff_owners can't be read, closed weekdays stay closed.
- Play time (v1.8.13): gameTimeText(g) shows playTimeMin–playTimeMax when both are set and differ, otherwise the duration. It is only for showing; gameLength() (the duration) still decides slots, clashes and the calendar. booking_widget_classic.html has the same function.
- gift_voucher_request.html, waiver.html, game_wishlist_form.html (?name=&phone=&email= fills it in), invoice_request.html and invoice_view.html (private token link).

### Shared scripts
- btb_access.js: page access check. Each page sets window.BTB_ACCESS = {tab:'pos'} or {roles:[…], owners:true}. Admins always get in. Never locks out when offline.
- btb_password.js: "new password at next login" screen on every staff page. From v1.1.0 (25 Dec 2026) it also puts a "See password" / "Hide password" button under the sign-in password box (id loginPass) on every staff page and under the two boxes on the new password screen; btbSeePassword('id') adds it to a box made later (used by the front desk's Make the front desk login). It switches the box between type password and text without moving it, so saved passwords still fill in, and goes back to hidden on Enter or when another button is pressed. PIN boxes don't have it.
- btb_past_lock.js v1.0.0 (26 Dec 2026): the code lock on past customers. The bar at the top (always on clients, clients_mobile, client_profile and activity_log; on other pages only when a locked booking is on the screen), the code box, set-up and My devices, and shared helpers: btbPast.find(email, phone) (staff_find_client_id), btbPast.fill(rows) (booking_private notes and the '🔒 Past customer' label), btbPast.history(ids) (booking_history). If the database functions are missing it falls back to the old look-up and shows nothing.
- btb_todo_jobs.js v1.0.0 (29 Dec 2026): staff to-do jobs. On btb_app it draws the Jobs to do box (old look: first thing in #calendar; new look: slot="past" of #ncHost). On btb_app, staff_portal and task_hub it puts the red number on Tasks, with a CSS variable (--btb-todos), so btb_nav.js and btb_calendar_new.js are unchanged. Only for logins whose role isn't admin and that don't have the front_desk tab. Reads cl_todos (open, owners_only false) when the page opens, when you come back to it and every minute. On the list: assigned to me or nobody, and due (counting remind_days) or no due_date; task_hub.html (todoOnList) and front_desk.html (todoIsOn, everyone's) use the same rule. Ticking saves only while the to-do is still open, so two people can't make two next copies. No database change: the cl_todos rules already let signed-in staff read and change to-dos that aren't owners only. To turn it off, set ON = false in it.
- btb_duplicates.js v1.0.0 (27 Dec 2026): customers who may be in twice, for owners. See Casual logins' bookings and merging customers.
- btb_qr.js: qrcode-generator 1.4.4 (MIT), draws the set-up square on the device. Loaded only on the set-up screen.
- btb_stepper.js: big − / + buttons beside any number box marked data-stepper.
- btb_help.js v1.1.0 (20 Dec 2026): Help is for owners only at the moment (Keren's ask). OWNERS_ONLY = true at the top of btb_help.js: the ? button, any other link to help.html on a page (e.g. Task Hub's phone menu) and the tab bar's More › Help only show for a login whose staff record is_owner (btb-admin get_my_role, then staff.is_owner; kept in sessionStorage btb_owner_check). help.html loads btb_help.js too and covers the page with a lock screen unless an owner is signed in; signed out it says to sign in, and if the check can't run it stays locked. The guide's words are still in the page source and in the public GitHub repo (manuals/ and help.html). Set OWNERS_ONLY = false to open Help to all staff again.
- btb_nav.js (20 Dec 2026): Keren's Option C tab bar along the bottom of every staff page (Calendar, Front desk, POS, Tasks, More). Loaded before </body> on btb_app, pos, task_hub, staff_portal, clients, clients_mobile, client_profile, reports, invoices, receipt_capture, control_room, smart_devices, activity_log, site_faqs, site_reviews, site_rooms, front_desk, shift_offer and help (help via manuals/help_template.html). Shows only when signed in (btb_staff_session), hides for the front desk login, and asks btb-admin get_my_role once per login (kept in sessionStorage btbnav_role) to show only allowed tabs; if that fails it shows every tab. Calendar goes to btb_app.html?date= from localStorage btb_cal_day, which btb_app saves in renderEvents (ignored after 12 hours). Adds html.btbnav-on and --bn (bar height) and moves each page's bottom items (help ?, Front desk pills, Task Hub +, Staff Portal bottom bar, Receipts save bar, toasts) up by --bn; full-height pages (POS, Staff Portal, Clients, Reports, Front desk) are made shorter by --bn. To turn it off (e.g. to go to Option A), set ON = false at the top of btb_nav.js.
- btb_timepicker.js (20 Dec 2026): Keren's time picker (Picker 1). Upgrades every input type=time and datetime-local by itself, including ones added later: the real box is hidden and keeps its 24-hour value (HH:MM or YYYY-MM-DDTHH:MM), a button shows it as "2:30 PM", choosing fires input and change, a value set by code shows straight away, disabled boxes can't open it, optional boxes get Clear. Mark an input data-native-time to keep the phone's own box. btbPickTime({value,title,min,max}) gives a Promise of "HH:MM" or null (used by Suggest a time). Loaded by btb_app, staff_portal, front_desk, task_hub, booking_widget and booking_widget_classic; deploy.sh copies it to /book/ too.
- btb_icon.js: game icons as emoji or picture (gameIconHtml, gameIconText).
- btb_email_blocks.js: email paragraph picker and ready-made emails on Clients. From v1.1.0 (22 Dec 2026) it also reads the client's vouchers with status requested or active (unpaid first) and fills {{voucher_code}} {{voucher_amount}} {{voucher_what}} {{voucher_for}} {{voucher_date}} {{voucher_buyer}}; a 'Voucher details from' picker shows when there is one. Anything left as [VOUCHER CODE], [AMOUNT], [VOUCHER] or [DATE ASKED] stops the send.
- btb_email_check.js v1.0.0 (28 Dec 2026): spaces in email addresses. On every customer page and every staff page that takes an email. See Email addresses with spaces.
- btb_slide_times.js v1.0.0 (28 Dec 2026): start times that slide to fit. On booking_widget, btb_app (both calendar looks) and front_desk. See Start times that slide to fit.
- btb_email_photos.js v1.0.0 (30 Dec 2026): photos in customer emails. `btbEmailPhotos.make(host, ready)` draws Add photos and returns count(), busy(), text(), payload(), clear(), lock(). Each photo is redrawn on a canvas (long side 2048, JPEG, under about 900 KB; up to 8), which drops EXIF and GPS. payload() is `{photos:[base64]}`, or `{}` with none. `html(message)`, `tag(message)` and `look()` show the photos on a sent message, using signed links (10 minutes) loaded when the message is opened. Used by btb_email_box.js, clients.html and clients_mobile.html; load it before btb_email_box.js.
- btb_email_box.js v1.3.0 (30 Dec 2026: photos; v1.1.0 28 Dec 2026: corrects a wrong address in the box; v1.0.0 26 Dec 2026, btb_app 16.16.0): the client page's email box as a pop-up. `btbEmail.open({clientId, email, name, bookingKey})`; used by emailCustomer() and emailGroupRequest(), both looks. Needs btb_email_blocks.js. Sends with btb-admin send_enquiry_template_email, which logs it on the client. It re-reads the client's name and email when it opens. `btbEmail.allowed()`: admin, manager, or a login with the Clients page that isn't gamemaster_own; the server refuses gamemaster_own by itself. It only emails the booking's customer: writing to someone else at the same company is still done on the computer Clients page. The email address at the top of Clients and Client Inbox opens that page's own box (`emailFromTop()`), and group requests go through `emailGroupRequest(gid)`. Don't add mailto: links to staff pages. Texts still open the device's messages (sms: links in `textInvoiceForm()` and the new look's Text button), because the app has no text service.
- btb_update_check.js: Reload bar when a newer version is live.
- btb_help.js: the ? button that opens this guide at the right section. From v1.2.0 (29 Dec 2026) pages listed in NO_BUTTON (pos.html, and receipt_capture.html from v1.2.1) have no ? button, because it sat over Pay and Save receipt; it sets window.BTB_HELP_HREF there and btb_nav.js v1.2.0 uses it, so More › Help opens help.html#pos or #receipts. Take a page out of NO_BUTTON to put its button back. From v1.2.2 (30 Dec 2026) HIDE_WHILE lists screens inside a page that hide the button only while they are open: #pStatuses (BtB App, Settings > Statuses), where it sat over Add, and from v1.2.3 #pBusiness, #pSiteText and #pConfig (over Save) and #pRoles (over Create login), and from v1.2.4 #pPageText (over Save page text). The other Settings screens keep it.
- invoice_render.js + invoice_letterhead.png: tax invoice layout.
- sw.js + manifest.json: installable app and phone notifications (VAPID keys are Supabase secrets).
- btb_fd_offline.js v1.0.0 and front_desk_sw.js v1.0.0 (29 Dec 2026): the front desk screen with no internet. See Front desk with no internet.
- btb_booking_details.js v1.1.0 (29 Dec 2026): everything about one booking in a box, on Reports. See Clearer reports.
- btb_deposits.js v1.0.0 (29 Dec 2026): what happens to a cancelled booking's deposit. On btb_app, clients, clients_mobile, client_profile and reports. See Deposits moved to a new game.
- btb_hint_file.js v1.0.0 (1 Jan 2027): makes the hints' Excel file, reads it back and works out what changed. Loaded only when someone presses Download or Upload, with ExcelJS 4.4.0 and xlsx 0.18.5 from cdn.jsdelivr.net.
- btb_guide_edits.js v1.1.0 (1 Jan 2027: ps, more photos on a reset step, and pics()), v1.0.0 (31 Dec 2026): puts a game's reset list together from its guide and what has been changed in the app, for game_guide.html and task_hub.html.
- btb_room_screen.js v1.3.0 (1 Jan 2027: play, hush, soundOn), v1.2.0 (1 Jan 2027: leftText, look.w.a, wide, pic.z), v1.1.0 (31 Dec 2026: look.sm and look.ob), v1.0.0 (30 Dec 2026): draws the players' screen, for room_screen.html and the small copy in game_guide.html.
- Error logger (copied into each page): sends uncaught errors to error_logs, shown in Settings › Errors (max 20 per page load).

### My week: Copy to next week (26 Dec 2026, staff_portal 2.14.0)
- `weekCopyStart()` compares the shown week with the one after and lists the days that differ. `weekCopyGo('will')` writes them and `weekCopyGo('was')` is Undo. A changed day copies as a changed day (staff_free_times scope 'date' plus staff_free_day_overrides); a day on the usual week goes back to the usual week. `weekCopyWrite()` adds the new rows and markers first and removes the old rows last, like the free-time editor.

### Today's line at the top of the website (29 Dec 2026, btb_app 16.24.0)

- What it shows is put together by BtbOpenToday.make() in btb_open_today.js. The website runs a copy of that code inside live-site/assets/routes-WawdxrL4.js, between /*btb_open_today.js:start*/ and :end*/. Change both together. In the website source it must be added again before a rebuild (live-site/README.txt).
- Store hours: database function public_store_hours(first day, how many days), up to 14 days ahead. It gives [{date, store: [{open, close}], auto, byHand, closedDay}], and "who" as well to a staff login. The rules are in sql/2026-12-29_store_hours_line.sql: 15 minutes away either side of a game, shortest stretch 60 minutes. In a shared game each person is only away for their own part (gm_part_span). Anyone can call it, since the website does.
- Online times: only the booking page knows them. todayOnlineTimes() in booking_widget.html sends {type: 'btb-today-times', date, first, last} to the page it sits in, once loaded, every minute, and when asked with 'btb-today-times-please'. The website reads it from its own booking box; the app opens the booking page out of sight while the Website wording panel is open.
- Settings: openLine in btb_booking_config: { on, words: { online, store }, days: [{ date, off, words, store }] }. Days that have gone are dropped at the next save. The panel is btb_today_line.js. saveConfigPart() in btb_app.html re-reads the settings and changes only siteText and openLine, so a page left open can't put older settings back.
- If the store hours or the booking page can't be reached, that half is left off. With neither, there is no box.
- Undo: turn it off in Settings. To take the database part out, sql/2026-12-29_store_hours_line_undo.sql.

### Game guide and players' screen (30 Dec 2026, control_room 37, game_guide 1.0.0, room_screen 1.0.0, sql/2026-12-30_game_guides.sql)
- Run the SQL before the pages go up. With no tables the button stays hidden and Control Room works as before.
- No puzzle answers or box photos are in GitHub (the repo is public). A guide is one file, <game>-game-guide.json (btbGameGuide: 1, game_id, name, guide, photos as data URLs). An owner, admin or manager loads it in the app: the photos go to the private game-guides bucket, the rest to game_guides.guide. Loading a newer file keeps staff changes (words, own, pics, look) and everything in game_guide_edits. The Cube's and Pirate Chest's files are kept in Claude's btb-app channel files, not here. A guide with no R has no reset list, and the reset button stays hidden.
- control_room.html opens game_guide.html in a frame and gives it window.BTB_GUIDE: the booking, the timer functions, Clues Given, Ask for help, and api() (Control Room's own login and renewal). The guide has no login or timer of its own.
- showGuideButton(): the button shows when game_guides has the booking's game. Without a guide it shows only for g_hire_cube and g_hire_piratechest (control_room 38), to owners, admins and managers. Add other game ids there when they have a file.
- guide JSON: SIDES (photo tabs), SP (tap areas, % of the photo), N (steps: need = steps that come first, auto = opens by itself, guard = question before it, go = photo to turn to, end = last step, spot and show = where to point), GR (steps done as a set), IT (items: name, found at, used for), INS (inside photos), MS (progress bar), warn, QM (quick messages).
- game_guide_runs: one row per booking, state = steps with their second, items, nudges. Whoever can see the booking can read and save it (RLS through game_bookings). Kept in localStorage (btb_guide_<booking>) too; the newer one wins; another device's changes are picked up every 6 seconds.
- game_guides: staff read; changes only through game_guide_save (one part at a time) and game_guide_load. These tables don't write to the Activity log, because every click would fill it.
- Players' screen: room_screen_start() gives a screen an id, a secret and a 6-number code; staff link the code to a game (room_screen_link). room_screen_get() needs the secret and returns only that game's current message, look and timer, asked every 1.5 seconds. room_screens and room_now have no direct access. Anyone can start a screen (60 waiting at most in 10 minutes), but it shows nothing until staff link it.
- A window on the same computer (room_screen.html?game=<id>) also gets messages through BroadcastChannel btb_room, so it is instant and works with no internet.
- Pictures are sent as signed links that last 7 days; opening the guide for a game today makes new ones.
- Undo: put control_room 36 back, then sql/2026-12-30_game_guides_undo.sql (turns it off, keeps the data).

### Players' phones, small pictures and short names (31 Dec 2026, game_guide 1.3.0, room_screen 1.1.0, btb_room_screen.js 1.1.0, sql/2026-12-31_players_phones.sql)
- Run the SQL before the pages go up. Without it everything else works, and the QR code for players' phones says it didn't load.
- Players' phones: room_join_key(game, booking) gives staff who can see that booking the key in its QR code (room_joins, a new key after 12 hours). room_screen_join(key) needs no login and makes a room_screens row with booking_id set. room_screen_get() answers "over" to that row when room_now is on another booking, and "gone" after 12 hours. 40 phones at most for a booking. Our own tablets (6 numbers) have no booking_id and work as before.
- The QR codes open /book/room_screen.html, so the staff address isn't in them. deploy.sh and .cpanel.yml copy room_screen.html and btb_room_screen.js to /book/ as well as /app/. The page has no links. If the device holds a staff login (btb_staff_session) it stops and offers to sign out before it connects.
- Small pictures: lighten() runs when the guide opens and after a new background. It makes a webp copy (1600 wide at most) of a big background as look.sm, and swaps big picture clues for a small copy. The first files stay in the bucket. look.ob = "off" sends no background to other devices.
- Short names: game_guides.own["b:<puzzle or all>"] = {words: short name}. own.<puzzle> is still a plain list of words. chg() reads the newest list before it saves, so two people adding at once both keep theirs.
- Which way the game master's own clock counts is kept on that device (btb_guide_up). The players' timer is look.t.up.
- Undo: put the three pages back, then sql/2026-12-31_players_phones_undo.sql (only the links to players' phones are lost).

### Practising with a game guide (31 Dec 2026, control_room 39, game_guide 1.4.0, no database change)
- Control Room lists every row of game_guides under the bookings (showPractice). openPractice() swaps window.BTB_GUIDE for practiceGame(g) while the guide is open, and closeGuide() puts the real one (GUIDE_REAL) back.
- practiceGame() has its own timer in memory. Its api() lets through only reading the guide, signing its pictures and, for owners, admins and managers, changes to the guide itself. Everything else (game_guide_runs, room_screens, room_now, room_joins) is answered on the page and never sent. A new call that game_guide.html makes is blocked in practice until it's added there.
- In game_guide.html, PR is true in practice: nothing goes in localStorage, and the players' window on the same computer uses the name practice-<game id>, so a real game's window ignores it.

### Who can change hints, and sounds (1 Jan 2027, game_guide 1.9.0, room_screen 1.3.0, control_room 41, sql/2027-01-01_game_guide_hints.sql)
- Run the SQL before the pages go up. It adds game_guide_hint(), for any staff login: add a hint (with title and look), add a picture, mark or unmark one for deleting. It works on the newest list, one save at a time, and can't change or remove a hint. game_guide_save() now takes only look from a staff login that isn't an owner, admin or manager.
- A page older than 1.9.0 still works for owners, admins and managers. For anyone else it says a kept hint didn't save.
- own["x:<puzzle>"] = {words or picture: who asked to delete it}. words["~off"] = {puzzle: [0 to 2], all: [first words]}: the guide's own hints that were taken out, so they can go back.
- em is editing (or marking, for a gamemaster). act() decides what a click on a slide does, edB() what is under it. The reset list keeps its own Edit this list button.
- A look can also hold snd (yes, no, well, bell, siren) and pin (on the teal bar). DEF is what Yes, No, Well done! and STOP come with. {z: 1} means someone took all of that off. STOP is added to the guide's quick messages by the page.
- Sounds are made by the browser (btb_room_screen.js play()), so there are no files. The guide plays them itself. The message sent has sn {k, n}: a screen plays it once when n is new, but not in a window the guide on the same computer looks after, and not on players' phones. A browser needs one tap on the page first.
- Undo: put game_guide 1.8.0, room_screen 1.2.0 and control_room 40 back, then sql/2027-01-01_game_guide_hints_undo.sql. Hints and marks are kept.

### Hints, looks and photos (1 Jan 2027, game_guide 1.8.0, room_screen 1.2.0, task_hub 2.31.2, no database change)
- Titles: game_guides.words.<puzzle> is [3 changed words, 3 changed titles], '' for as it came. words.all is triples for the guide's quick messages: first words, words now, title.
- words["~look"] = {a hint's words: {full, f font, s size, c colour, p position}}: a hint with its own look. It follows the hint when its words are changed in the app or from Excel (moveHL, hintSave). The look is merged into look.w in the message sent, so the players' screen needs nothing extra.
- pics["z:<file>"] = 'full' or 'fill': how a picture clue shows. Sent as pic.z.
- The message sent to a screen also has tl (the time left hint: the screen works the words out from the timer itself) and wide (use the whole screen, not look.w.a). look.w.a is the text area, [left, top, width, height] in %. A screen page older than 1.2.0 ignores these and shows the message as before.
- Photos, in game_guide_edits: GR.P-<photo> = {t name, p file, ar [width, height], b [{s id, n step, r [left, top, width, height] in %, l words}], lock step to be done first, off}; an added photo's id starts with n. GR.PO = {o: [order]}. GR.I-<step> = {t, p} for Look inside. As everywhere there, only what differs from the guide is kept. layP() lays them over the guide's SIDES, SP and INS.
- R.<step>.ps holds a reset step's extra photos.

### Editing a game guide (31 Dec 2026, game_guide 1.2.0, task_hub 2.31.0, activity_log 1.0.8, sql/2026-12-31_game_guide_edits.sql)
- Run the SQL before the pages go up. With no table (404) the guide and the reset list work as before, with no edit buttons.
- Changes are never written into game_guides.guide. They sit beside it in game_guide_edits, one row per thing: key N.<step id>, GR.<group id> (steps done as a set), R.<reset step id>, R.w (the warning), R.order and N.order (all the step ids, in order). value holds only what is different from the guide, and {} means nothing is. No row is deleted.
- So the first words can always be put back, and a newer guide file keeps the changes. Where a newer file changes words that were also edited in the app, the app's words still show until they are put back.
- Play steps: title, where, how it works, answer, red warning, Please check, button words, short name, order and what they need first (value.need, a list of step ids) can change. The items can't be changed in the app. The photos and tap areas can since game_guide 1.8.0.
- BTBGuideEdits.play() works out the order: never above a step it needs, sets (GR) together, the last step last. If changed needs ever go round in a circle (say after a new file), it uses the guide's own. The progress bar and Look inside follow the same order. A game in progress keeps its ticks, because they are kept by step id.
- The database checks the same thing (_game_guide_order_ok): a save that leaves a step nobody can reach is refused with LOOP and nothing is saved.
- Reset steps: title, photo, jobs, notes, order, add and take off (value.off, so it can be put back). An added step's id starts with n.
- A reset step's id is the 5th part of its entry in guide.R.s, or its place in the file (0, 1, 2...) if it has none. Ticks (rs) are kept by that id, so they stay with their step when the list moves. When a new file changes the order of guide.R.s, give each old step its old id as the 5th part.
- game_guide_edit(p_game, p_set, p_was): owners, admins and managers only, checked in the database. It saves all of p_set or none. If any part isn't what p_was says any more, someone else changed it first: nothing is saved and the answer is ok: false with what is there now. The page then shows their words and keeps what was typed.
- The guide looks for other people's changes every 30 seconds, but not while something is being typed. Task Hub reads the list fresh each time a reset opens.
- Every change is in the Activity log as Game guide words, with the words before and after. Only owners can see it.
- Undo: put game_guide 1.1.2, task_hub 2.30.0 and activity_log 1.0.7 back, then sql/2026-12-31_game_guide_edits_undo.sql (turns it off, keeps the changes).

### Not saved yet: btb_unsaved.js (26 Dec 2026, on every staff page with something to change)
- Load it before btb_nav.js. It remembers what each box held before a person touched it, and asks when something still differs as they leave. Boxes that the page fills in by itself don't count, nor do boxes that are hidden.
- What counts as leaving: links, the tab and menu buttons (showTab, switchTab, setView, location.href, log out, `data-tab`, `data-bn`), and a close or back button for what is inside its own box. A button labelled Cancel never asks. `beforeunload` covers closing and reloading.
- What counts as saved: a press on a Save button (or a box that saves itself) followed by a write to the database that worked. A failed save stays "not saved".
- Each page can set `window.BTB_UNSAVED` before loading it. `forms` names a form and its Save button (`save: null` means it sends, books or charges, so the question offers no Save). `states` watches settings that are kept in memory until Save, like Booking Config (`CFG_KEYS`), Pricing Presets and Page Text. `flags` uses a page's own "changed" marker. `skip` lists boxes to ignore, such as searches and filters. `nav` and `stays` add to or take from the leaving buttons.
- When you add a form that has a normal Save button beside its boxes, it works with no set-up. Add new search or filter boxes to `skip`, and a new Booking Config field to `CFG_KEYS`.
- Not loaded on Reports, Activity log or the shift offer page.

### Ask only, or book online (26 Dec 2026, btb_app 16.15.0)
- `enquiryOnlyGames` in the booking config is the list of game ids customers can only ask about. If it isn't set, The Cube (`g_hire_cube`) is the only one. `isEnquiryOnly()` in booking_widget.html reads it, and `setGameEnquiryOnly()` in btb_app.html writes it from the Games screen.

### Start times that slide to fit (28 Dec 2026, btb_slide_times.js 1.0.0, booking_widget 1.8.15, btb_app 16.19.0, btb_calendar_new.js 1.1.4, front_desk 1.14.5)
- Keren's Option A, for The Cube: its 30 minute reset can't be shortened, and 75 + 30 minutes doesn't fit usual times that are 90 minutes apart.
- `btbSlide.fit(game, usualTimes, bookings)` is the one rule every page uses. It works from the game's own duration, buffer and hire hours. A usual time only moves if a confirmed, requested or completed booking of the same game that day overlaps it (reset included): by the least it can, up to 45 minutes either way, to a quarter hour if one fits. Each usual time gives at most one shown time, a usual time already used by a booking isn't offered again, and two shown times are never less than 45 minutes apart. If nothing fits, the usual time stays and shows Full.
- Which games: `slideGames` in the booking config, a list of game ids, written by `setGameSlides()` on the Games screen. If it isn't set, The Cube (`g_hire_cube`) is the only one. The cafe never slides.
- Booking page: `getSlotsForGame()` gives the moved times and `slidSlots()` says where each came from. Everything else (game master free, resets, call-to-book, closed days) is checked by getSlotStatus() for the moved time. `isRequestOnlyTime()` treats any time at or after the day's first request-only time as a request for these games. On an owner-opened day the times slide first, then only those inside the owner's free time show. After a booking is taken by someone else, going back draws the times again.
- BtB App: New booking and Reschedule show "Times that fit" (`showTimesThatFit()`, bookings read fresh through `gameDayBookings()`, which the clash warning also uses). The Package form has no such box; its clash warning works as before.
- Database: nothing changed. check_online_booking_clash and respond_booking_request already compare each booking's real start, duration and reset under a lock for the day, so a moved time is accepted, an overlap is refused, and two people booking at the same moment can't both get it.
- booking_widget_classic.html (the old backup copy) doesn't slide; it lists the usual times.
- If the file doesn't load, every page lists the usual times. It is in deploy.sh's /book/ list.

### Price list order
- A price list uses the first row that fits the group size, or the last row if none does. So the stored order matters. The Pricing Presets screen sorts only what it shows, and must never save the sorted order. `tiersPay()` works out the "What they pay" line with the same rule.

### Reset, set-up and shut down: taken as done (29 Dec 2026, task_hub 2.23.0, btb_app 16.20.0, front_desk 1.15.0)
- A game has started when its timer is on or was started (game_bookings.timer_running / timer_started_at) or its start time has passed; the done flag isn't used, because most games are never marked done.
- Task Hub's ensureRuns(): an open set-up for a game that has started, and every open reset in the room from before the latest started game (earlier games today, earlier days, and send-backs made before it started), are patched to status done with completed_by null and a note line starting '⏩ Taken as done'. Earlier-day set-ups whose game didn't run are still closed as skipped. Shut downs are never taken as done, and an earlier day's open shut down is no longer closed as skipped; the 30-minute back-to-back rule (needsShutdown) is unchanged.
- loadRuns() also loads whoNeeded: done runs from the last 7 days with no completed_by and that note line. They show at the top of Today as 'Who did these?'; openConfirm() opens the run in confirm mode with a Who did it? box, and saving sets completed_by and adds 'Done by …' to the note (the done time is kept).
- Confirm mode ('Skip questions & confirm done'): visibleItems() shows only maintenance questions (isMaintQ(): raises_issue_when is Yes) and their follow-ups, plus any item whose saved answer already raises an issue (flaggedItem()), so switching to it can't lose a problem (task_hub 2.26.0). It isn't a saved mode (cl_runs.mode allows only full and quick): the run keeps its mode and a note line '✔ Confirmed done, questions skipped, by …' says so. completed_by is the login's staff (null on a login with no staff record, such as the front desk's). A name written in 'Someone else did it?' (required with no staff record) is kept as a note line '👤 Done by NAME (written in by …)' (task_hub 2.25.0); doneBy() in Task Hub and ckWho() in btb_app.html (16.20.2) show it in place of the login's name wherever who finished a list is shown. 'Who did these?' still sets completed_by from the staff list.
- Calendar (gameStartedBk) and front desk (gameState live) don't show Not reset or Not set up on a game that has started, so they agree even before Task Hub has been opened.

- front_desk 1.18.1 (31 Dec 2026): one `@media (max-width:700px)` block makes it fit a phone, for testing. Wider screens are not touched.

### Front desk with no internet (29 Dec 2026, front_desk 1.18.0, btb_fd_offline.js 1.0.0, front_desk_sw.js 1.0.0, btb_nav.js 1.2.1)
- Two copies, both only for the front desk login (isFrontDeskLogin()). The bookings: localStorage `btb_fd_bookings`, one copy written over after every good load (30 seconds), today to today + 7, same statuses as the board. The page: front_desk_sw.js, a service worker with the scope ./front_desk, so no other page goes through it; sw.js (notifications) is unchanged.
- What is saved per booking is the list in slim(). First name and initial (shortName()), never surname, phone, email, address, the birthday person's name and age, or payment methods. tidy() takes emails and phone numbers out of notes; it goes by how they look, so an unusual one could get through. It isn't encrypted: anyone who can use that Windows login could read it, as they could the signed-in screen.
- Cleared by doLogout(), by btb_nav.js when any page removes btb_staff_session, by opening the front desk signed out or with another login, and when its last day has passed.
- New versions: the page is asked for from the website every time; the kept page is only used after a failure, an error answer or 8 seconds (files 5 seconds). A new page replaces the kept one only once it is whole (title, BUILD_VERSION, closing html tag) and every file it names is kept. btb_update_check.js's request is never answered from the copy.
- To switch it off, replace the contents of front_desk_sw.js with the three lines in its header and take out btbFdCopy.keepPage(). Don't delete the file: a computer that has it would keep it.
- goOffline('off') when the bookings can't be reached (network, no answer in 15 seconds, 5xx, not JSON) and 'stale' when the request was refused; backOnline() on the next good load. While offline it tries every 8 seconds. dayRows() picks what this page already loaded, otherwise the copy. needNet() stops anything that saves or leaves the page.
- refreshAuthToken() used to sign the front desk out if Supabase answered with a web page (an outage page); now only a 400 or 401 does.
- Not covered: Chrome set to clear data on closing, or someone clearing its browsing data, removes both copies. Another address (btb-app.pages.dev) keeps its own copy.
- Tested 29 Dec 2026 in Chromium on made-up servers that were really stopped: internet, website and database cut separately, hanging, slow, restart, past midnight, 6 and 21 days later.

### The new calendar look (26 Dec 2026, btb_calendar_new.js and .css, btb_app 16.13.0)
- Rooms today, free time (btb_calendar_new.js 1.1.5): freeFrom(r,list) is the first minute another game could start in a room today. It starts at now, or at the day's start if that's later (the earlier of the opening time in Booking config and the day's first booked game), adds the room's reset time if the room needs a reset, then moves past each booked game in the room plus its reset. When that is later than the start, a room needing a reset reads 'Free after <time>' with 'Reset by <next game>' under it.
- A second screen drawn over btb_app.html's calendar. The old calendar's code isn't changed. Switch: localStorage `btb_look` = `new` or `old`, per device; nothing saved means the old look. The front desk login never gets it.
- It draws from the page's own `bookings`, `meetings`, `groupRequests`, `resetInfo`, `setupInfo` and `shutdownInfo`, and every save calls the page's own functions (toggleGM, saveNote, confirmReschedule and so on). Reset, set-up and shut-down marks are read from the old card's own functions, so the rules live in one place.
- It lives in a shadow root (`#ncHost`), so its styles can't touch other screens. The New booking, Package and Meeting forms, the timer strip and the past-customer bar are the old elements, moved in while it's open and put back on leaving. Reschedule, cancel, change game and edit hire use the old boxes from buildCard and buildHireEditor.
- While it's open it stands in for renderEvents, renderSchedule, setView, scrollDetailsIntoView, showApp and showTab. If one of those is renamed, change the end of btb_calendar_new.js too.
- Kept per login on the device: `btb_nc_view_<user id>` (My view, buttons, room boxes) and `btb_nc_seen_<user id>` (new bookings already seen). It checks for new bookings once a minute.
- Sizes: every measure in the css is a multiple of `--u` (boxes) or `--f` (words), set by setSize() from Size in My view. Phones that enlarge words are measured with a hidden line of text (phoneText) and that is taken off, so `--f` is `--u` divided by the phone's own enlargement. The old forms shown inside keep the phone's setting.
- How it was paid: partsOf() reads the deposit (deposit_method), `payments`, and vouchers, which POS saves in `addons` as money off the total.
- Rooms shown: every active escape game and the VR games that can be booked or hired. No box for the cafe or casual VR rides. Short names, order and types are the SN, ORD and KIND lists at the top; a new room works without being added there.
- Sending a reset back adds a cl_runs row noted "Sent back by", as Task Hub does. Sending a set up back reopens that set-up run (as Task Hub's Edit answers does).
- To turn it off for everyone: remove its script line from btb_app.html.

### Login and session
- Supabase Auth with email and password; a username without @ gets @btbescaperooms.co.nz added.
- One shared session in localStorage key btb_staff_session across all staff pages.
- Logins are renewed before they run out; a "JWT expired" answer is renewed and retried once; network or server trouble never signs anyone out (only a 400/401 on renewal does).
- New sign-ups are turned off in Supabase; staff logins are made by the staff-accounts / btb-admin functions. If adding a login fails, check that setting first.

## Roles and security

### Roles
- user_roles is the root of trust (role, name, allowed_tabs). It has no policies for the public or logins; it is read and changed only through edge functions.
- Roles in use: admin, gamemaster, gamemaster_own (plus manager). Owners are staff with is_owner = true.
- Staff Portal roles (Game master, Front desk, Manager, Admin and custom ones) are kept in settings key btb_login_roles, each with page ticks and a database level: Own games, All games, Manager or Admin.
- allowed_tabs holds the BtB page ticks (calendar, pos, waiver, leads, task_hub, control_room, staff_portal, reports, settings, front_desk) and Staff Portal ticks (sp_custom + sp_* keys).

### Database rules (RLS)
- Speed (sql/2027-01-01_faster_rules.sql and its _undo): in a rule, write a question about the login as `(select public.is_owner())`, not `public.is_owner()`. With the select, Postgres works it out once for each request; without it, once for every row. The answer is the same. It only suits functions with nothing from the row in them, so my_client(id, ...) stays bare. The file changes 19 rules this way and no others.
- Every table has row-level security on.
- Helper functions: is_staff(), is_owner(), is_admin_or_manager(), current_user_role(), my_staff_id(), sees_all_bookings(), my_booking(), my_client(), can_edit_task_config().
- Gamemaster Own logins only read bookings they run, made or were asked to run, and those clients, emails, notes and waivers. staff_booking_slots(from,to) gives everyone booking times without customer details.
- Staff can't make themselves owner, change their own pay, role, date of birth or timesheet approval (protect_* and enforce_* triggers).
- The public key can only insert online bookings with safe values (guard_online_booking, check_online_booking_clash, guard_closed_weekday_booking), and reads public views and public_* functions.
- guard_closed_weekday_booking (21 Dec 2026, sql/2026-12-21_owner_open_closed_weekdays.sql): an online booking (confirmed or requested, played here) is refused with SLOT_TAKEN on a Closed day, or on a weekday closed in Opening hours unless an active owner's My Week free time covers the whole game or someone is rostered for the whole game. Staff bookings, enquiries, time requests and hires are not checked.
- Settings and games can only be changed by admins and managers.
- btb_security_review.md holds the full security review and fixes.

### PINs
- staff_pins holds scrambled PINs; nobody can read it directly. set_my_pin, set_staff_pin, staff_pin_list, check_staff_pin. Two people can have the same PIN from 27 Dec 2026 (sql/2026-12-27_staff_pins_may_match.sql, undo beside it): every check asks for the person first. 5 wrong tries locks it for 5 minutes. From 27 Dec 2026 (sql/2026-12-27_staff_pin_lockout.sql, undo beside it) the 3rd and later lock within 24 hours lasts an hour and adds an owners-only cl_todos row (one a day per person). staff_pins has lockouts and last_lockout_at for this. A right PIN or a new PIN clears them. The pages show the message the function returns, so no page changed.
- Control Room PIN (settings key btb_control_room_pin): only owners can read or change it, and the database checks a typed PIN itself. 5 wrong tries locks it for 15 minutes (20 Dec 2026).

### Receipt and voucher emails (21 Dec 2026, btb-admin v34, POS 1.10.0)
- Keren's rule: "only owners, admin & managers can send email from their own device, with ability to add own wording. Others can send from front desk POS with a pin with no personal wording."
- btb-admin send_pos_receipt_email and send_voucher_email: admin, manager or staff.is_owner logins work as before. Any other login must have front_desk ticked (the front desk login) and send pinStaffId + pin, which the function checks with check_staff_pin (the caller's own login, so wrong tries count towards the 5-try lock). For those senders the voucher email is built in the function from the vouchers row with the standard message (purchased_by, recipient, status); their htmlBody, wording, cc and from address are ignored. Receipt HTML still comes from POS.
- Ready to pay and Use voucher (POS 1.12.0, 25 Dec 2026): posSectFrame draws both with the heading at the top, a scrolling middle and Back fixed at the bottom; posSetPanel keeps the scroll place on a redraw. POS_PAY_BTNS is the one list of buttons for a booking and a package. Voucher isn't a payment method: it opens Use voucher (voucherFromPay remembers to go back to Ready to pay). A package's voucher goes through applyGroupVoucher, which uses psaBkApplyAdj to share it over the games, largest owing first; only the first line carries the voucher's id, so taking off that line is what makes the voucher usable again. Stripe is off this list only.
- Take money off a whole package (POS 1.13.0, 26 Dec 2026): applyGroupDiscount. It saves a normal 'Discount: reason' minus line in `addons` on each game it comes off (amount, applied, by, byStaffId) and lowers that game's total_amount. The lines of one lot of money off share an id, `pkgOff`, so the package screen and the receipt (rcptCombine) show one line. groupDiscountShares takes it off the game owing the most first, and off games already paid only once nothing is owing. removeGroupDiscount puts all of it back, from × on the package or, after asking, from × inside one of its games. If one game doesn't save, it says how much came off and leaves that line to take back. If a game is cancelled, the part of the money off that sat on it goes with it. It doesn't use psaBkApplyAdj (vouchers, This sale), because that only takes off what is still owing. No database change.
- Booked price on each game's line (POS 1.13.1, 26 Dec 2026): posGamePrice = the saved total_amount less every line in `addons` (a hire's fees and hire_extras too), the same sum as buildLines in invoices.html. Used by the booking screen, the package screen and rcptBookingParts (receipts). Before, the line came from calcPrice (today's price list), so it was wrong after a price change; hire lines also didn't add up once they had add-ons. calcPrice is still used for a booking with no saved total.
- Changing players (POS 1.13.2, 26 Dec 2026, Keren's Option A): posSetPlayers, used by adjustPOSPlayers (Bookings screen) and psaBkPlayers (This sale). posPlayersPrice compares today's list price per person for the old and new size: different means the new size has its own price, so calcPrice is used; the same means the booked price per person times the new number. Flat-price games don't change, and hires keep their price. posBookedAt remembers the booking as it was before the first change, so going back gives the same price (until the page is reloaded). Add-ons are never touched. Minus lines (voucher, money off, refund) are only made smaller when they would take the total below $0; `full` on the line keeps the original amount and it grows back when players are added. Quick taps wait in posPlayersQ, because two saves at once counted the change twice.
- GST on receipts (POS 1.11.3, 23 Dec 2026): rcptEmailHTML in pos.html builds every emailed receipt. It shows RCPT_SELLER (Beyond the Box Escape Rooms, GST number 132-864-330, the same number as invoice_render.js SELLER.gst and BtB's Xero invoices), an 'Includes GST (15%)' line (total × 3/23, rounded to the cent; left off when the total is $0 or less) and the IRD statement that GST is included. That meets IRD's taxable supply information for sales over $200. If the GST number ever changes, change it in both pos.html and invoice_render.js.
- Every receipt and voucher email writes an activity_log row (action 'emailed', table emails or vouchers, who = the PIN's person "(at Front desk)" or the login's name, row_data: to, sent_by, login). Voucher notes say who sent it.
- POS: callEdgeFunction asks btbAskStaffPin (btb_staff_pin.js 1.0.1, which now also hands back the typed PIN, never saved) before these two actions for other logins; the Personal message boxes are read-only for them. Activity log page 1.0.4 shows 'emailed' entries.

### Email addresses with spaces (28 Dec 2026, btb_email_check.js, btb-admin v36, btb-public v10, sql/2026-12-28_clean_email_addresses.sql)
- Why: a customer typed a space in her address on the website form, so Keren's reply was refused by the email service.
- The rule: hidden characters always come out. A space comes out at the ends, beside the @, or in the unfinished part after the @, and only when the result is a proper address. A space in the part before the @ stays, because "Sam Lee sam@x.com" joined up would be a different address. Those are asked about instead.
- The same rule is in four places: clean() in btb_email_check.js, cleanEmail() in btb-admin and in btb-public, and public.clean_email() in the database. Change all four together.
- Pages: any input type=email is tidied when you leave it. clean, problem, ask and contact (the "email or phone" boxes) are for customer pages, with a small stand-in on each page in case the file can't load. okToSave, why and fix (the yellow box) are for staff pages. fix saves to clients.email and then calls back, so the page can send the same message again.
- Database: triggers a_clean_email on clients, waivers, invoice_requests, invoices (bill_email), quick_sales (invoice_email), staff (email, personal_email) and user_roles. They only clean; they never refuse a save. public_find_client_id, public_get_client_id and staff_find_client_id clean the address before looking for the customer.
- btb-admin v37 (30 Dec 2026): send_enquiry_template_email takes `photos` (up to 8 JPEGs, 12 MB together). It saves them, sends them through Resend as attachments, then logs the message with their paths. If saving fails nothing is sent; if sending or logging fails the files it just saved are removed.
- btb-admin: send_enquiry_template_email, send_pos_receipt_email and send_voucher_email clean to and cc, refuse an address that can't work (400, with the reason), and put the email service's errors in plain words (plainSendError). create_staff_login cleans the login email.
- New customer pages that take an email: load btb_email_check.js and add it to deploy.sh's /book/ list (already there). Undo for the database part: the _undo file.

### Two email addresses for one client (29 Dec 2026, sql/2026-12-29_second_email.sql, btb-inbound-email v14)
- clients.email2 is the second address. clients.email stays the main one: btb-booking-confirmation, booking-request, today-request, customer-alert, invoices, POS and anything else that sends by itself still read only email.
- Triggers on clients: a_clean_email now cleans both columns, then b_two_emails (clients_two_emails()) keeps them tidy. Empty email: email2 moves up. Same address in both: email2 is emptied, but when an update has just made the old second address the first one, the old first address goes into email2 (unless it was never a proper address).
- Looking someone up by either address, the first addresses winning: find_client_by_email(text) for incoming email (service role only; then whoever was last in touch), public_find_client_id, public_get_client_id and staff_find_client_id.
- public_get_client_id (website forms) makes a typed second address the first one, so the confirmation goes there. For staff bookings and packages csUseTypedEmail() in btb_app does the same.
- _client_pairs() pairs two records when any of their addresses match. merge_clients keeps the picked address first and the next one second; a third or fourth goes in the notes. undo_client_merge puts both columns back.
- btb-inbound-email: Resend's webhook gives only the address, so the sender's name is read from the From header of the full email (nameFromHeaders), and only if that header has the same address. Two clients sharing an address used to make a third one; now the last one in touch gets it. If the database look-up is missing it falls back to the first address.
- Sending: clients.html recipients have a key (client id, or id|2 for the second address). clients_mobile keeps replyState.toField. btb_email_box.js shows a To list. client_interactions doesn't record which address an email went to, so on a client with two addresses the message says only who it was sent to.
- fix() in btb_email_check.js takes field: 'email2' to correct a second address.
- Undo: the _undo file. It keeps the email2 column and what is in it, so the pages carry on working.

### Deposits moved to a new game (29 Dec 2026, sql/2026-12-29_kept_deposits.sql, btb_deposits.js 1.0.0)
- The money is always on exactly one booking. Table kept_deposits only records what should happen: from_booking, amount, book_by, status (waiting, used, lost, stopped) and used_on. "Not used" isn't stored: it is waiting with book_by before today. Lost means BtB keeps it: no book_by, and kept_by and kept_at say who and when. A paid deposit on a cancelled booking with no waiting or lost row is "not decided yet". One waiting or lost row per booking.
- Trigger zz_take_kept_deposit on game_bookings (before insert, or when status changes) moves a waiting deposit onto the client's next confirmed booking when it's made on or before book_by. It carries deposit_amount, deposit_method, deposit_paid_at (the day it was really paid), deposit_ref and deposit_recorded_by, takes the deposit off the cancelled booking and writes a staff comment on both. If anything goes wrong it only logs a warning, so a booking always saves.
- It passes over a booking that already has a paid deposit, a total below the deposit, a $0 total, a date that has gone, a request, or a package game whose linked game has the deposit.
- keep_deposit(booking, date), deposit_lost(booking), stop_keeping_deposit(id) (back to not decided), move_deposit(booking, to): can_manage_money logins only. move_deposit onto a booking with a deposit already paid adds it as a payment instead. A direct edit of the table isn't allowed; staff read it only for clients they can see.
- public_deposit_moved(booking, token): the booking page asks it after saving. It needs that booking's private token and gives back only the amount.
- Marking a deposit lost moves no money. Revenue Overview and Payment Methods leave out cancelled bookings, their deposits included, as they did before.
- invoice_collected counts a moved deposit for the invoice it was first paid on. past_open_client_ids keeps a client with a waiting deposit unlocked.
- Pages: Cancel box in both calendar looks (slot, ready, apply), hires (ask), clients, clients_mobile, client_profile and the Reports booking box (panel), booking forms (notice, moved). canChoose() in btb_deposits.js only hides buttons; the database does the real check.
- btb-booking-confirmation needed no change: a booking with deposit_paid already says the deposit has been received.
- Undo: the _undo file. It keeps the table as kept_deposits_old, and deposits already moved stay where they are.

### Signing out and browser safety settings (27 Dec 2026)
- btb_nav.js 1.1.0 (loaded by all 19 staff pages) wraps localStorage.removeItem: when a page removes 'btb_staff_session' (every Log out, Sign out and the no-access screen's Log out), it first sends POST /auth/v1/logout?scope=local with that login's token (keepalive, errors ignored), so Supabase ends that login's refresh token; other devices stay signed in. A login that had already run out is renewed once first (token?grant_type=refresh_token), because Supabase only ends a login with a working token. The access token already handed out still works until it expires (up to an hour). It runs even if the tab bar is turned off.
- Browser safety settings in app.htaccess (/app/): Strict-Transport-Security max-age 30 days (no includeSubDomains), X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Content-Security-Policy frame-ancestors 'self' and both btbescaperooms.co.nz hosts. /book/ gets book.htaccess (deploy.sh, falls back to app.htaccess): the same minus frame-ancestors, so the website can still show the booking page. No Permissions-Policy, so the receipt camera is unaffected.
- To undo: take the '# 3. Browser safety settings' block out of app.htaccess and book.htaccess, or the removeItem block out of btb_nav.js.
- Tested 27 Dec: signing out on all 19 staff pages in a test browser, with a login that works and one that has run out; headers on a local Apache 2.4.

### Casual logins' bookings and merging customers (27 Dec 2026)
- sql/2026-12-27_casual_bookings_and_merge.sql (undo beside it). For logins without sees_all_bookings(), staff_find_client_id only gives back a customer that login can already see, so the booking form adds a new clients row. Trigger before_own_client_guard on game_bookings (insert, or a changed client_id) lets those logins use only a customer they can see, or one already on a booking of theirs that day.
- Owners only (is_owner() checked inside): client_duplicate_count() for the note at the top (null for anyone else), client_duplicates() for the list, client_not_same_person(), merge_clients(keep, gone, take[]) and undo_client_merge(id). Two records are a pair when they share an email, a phone (past_phone, 7 numbers or more) or a full first and last name.
- merge_clients finds every table with a foreign key to clients by itself, so a new table is covered, as long as it has an id column. It fills blanks, keeps two email addresses (29 Dec 2026), puts other details not kept in the notes, moves everything, then removes the second record. client_merges keeps both records as they were and what moved, for the undo. client_not_same keeps the "not the same person" answers. Neither table can be read directly. A locked past customer can't be merged until unlocked.
- btb_duplicates.js 1.0.0: the note and the box, on btb_app, clients and clients_mobile. Loads 2.5 seconds after the page, asks again after half an hour. The older record is always the one kept. Does nothing if the functions aren't in the database.

### Overnight tidy-up and flow fixes (21 Dec 2026)
- Navy text (#1a1035) instead of white on teal buttons and chips: 79 places on 16 staff pages (white on #07b4c5 was 2.5:1, navy 7.1:1). Customer pages left as they were.
- iPhone zoom: every page with a box has `<style id="btbIosZoom">`: on iPhones only (`@supports (-webkit-touch-callout:none)`, under 820px wide) inputs, selects and textareas are 16px. Help gets it from manuals/help_template.html.
- One time format "2:30 PM": fmt12 on Task Hub and Front desk, Staff Portal timesheet times, Control Room booking list (crTime12).
- "✓ Saved" wording on every page.
- POS: tapping your name asks before signing out.
- booking_widget 1.8.10: history.pushState per screen (wraps the final window.goTo); popstate shows the screen before; on-screen Back links step back through history; after s4/s4-group, Back calls startOver() and walks quietly back to the first entry. Deposit "💳 Card" label is "💳 Card or eftpos in person".
- reports 1.0.28: rget() records any part that fails; red #reportLoadWarn banner, tap to reload.
- btb_update_check.js 1.0.1 (sits above the tab bar via --bn) on btb_app, pos, front_desk, task_hub, staff_portal as well as clients and clients_mobile.
- Control Room 34: text-gray-400/500 and faint purple made lighter on the dark background.
- deploy.sh writes app.htaccess into public_html/book/.htaccess too (same first-line rule), so customer pages are compressed and cached like /app/.
- Checked 21 Dec: all 29 pages load with no errors signed out, as an owner and as the front desk login (jsdom); front desk cash-up and POS Mark paid call the PIN functions; booking page Back passes 12 checks.

### Clearer reports (29 Dec 2026, reports 1.1.0 and 1.2.0, btb_booking_details.js 1.0.1, btb_app 16.21.0)
- One set of money words: moneyState(b) in reports.html gives {label, badge, total, paid, owing}; bookingState(b) is where the booking is up to; paidHow(b) is how the money really came in. Every report uses these, so change words there. calcCollected() and the totals are unchanged.
- deposit_method 'stripe' is what booking_widget saves for "Card or eftpos in person". There is no Stripe connection anywhere. METHOD_LABELS in reports.html shows it as "Card in person". POS and the calendar still say Stripe.
- Loading: loadData(from, to, fails) returns a parcel and useData() puts it in place. loadAndRender() numbers each load (loadSeq) and drops any that isn't the newest. Before this, a slow This month could finish after a quick Today and put the wrong figures under the lit button. refreshReports() is the quiet refresh (every minute while visible, and on focus): it redraws only if something changed, and a failed quiet refresh changes nothing.
- Who Owes Money (reports 1.2.0): owedList(), from owedRows (confirmed or completed, price over 0, from a year ago onwards, whatever dates are picked) and allVouchers (requested or active, not paid, not a giveaway). Groups are in OWED_GROUPS. CHASE_AFTER_DAYS = 2, OLD_AFTER_DAYS = 30. It replaced Outstanding Balances and Who to Chase; showReport('outstanding') and ('chase') open it. body.no-dates hides the date buttons there. How many bookings are paid in full for the dates picked moved to Revenue Overview. The tickbox (setNoDeposit(), reports 1.2.0) saves game_bookings.deposit_amount = 0, which front_desk and invoices already read as no deposit asked for, and adds a staff_notes line holding the old amount ("Deposit was $35.00"). Unticking puts that amount back, or null (the usual deposit from btb_booking_config). It re-reads the booking first and won't change one that has just been paid. With an unpaid sent invoice, 0 can just mean it's all on the invoice, so tickedNoDeposit() looks at the staff comment instead, and To pay is what's left on the invoice. POS turns 0 into blank when it loads its list, so it can still show the usual amount beside "Deposit received" until the booking is opened.
- corporateOf(b) returns {why, name} or null: company on the client, "Company:" or "School:" in the booking note, invoice request, invoice bill_to, Corporate tag, or a company/team building occasion. realCompany() throws out phone numbers, n/a and the customer's own name.
- Products: productKinds(). Extras (money off, money added) on a shop sale go with the kind when the sale has one kind, else "Extras and money off"; they never count as items sold. A booking counts once under its game's kind (gameKind()), less its paid extras, which go under their own kind through productId. The total always equals Revenue Overview's.
- btb_booking_details.js: btbStory.open(id) opens the box on any row with data-bk. It reads game_bookings, activity_log, invoices, client_interactions, staff and waivers. changeLines() turns one activity_log row into plain words (timers and photos are left out). activity_log is owners only (RLS) and began 14 Dec 2026, so for older bookings it falls back to payments[].at, deposit_paid_at and addons[].at.
- Why a booking was cancelled is a staff comment starting "Cancelled because: ", written by the calendar's Cancel booking box (btb_app) or Save reason in the details box. cancelInfo() also reads the older notes (cal.com, time requests, group requests, abandoned). With no log entry the cancel date is updated_at, shown as "About".

### Voucher code checks (21 Dec 2026, Keren's Option A, btb-public v9, sql/2026-12-21_voucher_check_attempts.sql)
- btb-public validate_voucher allows 10 wrong codes an hour for each visitor. A visitor is the caller's internet address (cf-connecting-ip, else x-forwarded-for), scrambled with SHA-256 and the server's secret, so the address itself is never stored. Wrong codes are written to voucher_check_attempts (no policies; tidied after a day).
- After 10 wrong codes in an hour, every code from that visitor gets "Too many voucher codes tried. Please call us on 022 053 7365" until the hour has passed. Right codes don't count. Customers on the same internet connection (for example one office) share a count.
- If a request comes with no address, there is no limit (so customers are never lumped together).
- Tested 21 Dec from the database server's address: 12 wrong codes counted, the next one refused.
- edge-functions/btb-public/index.ts now matches the live v9 (the repo copy was v6 before).

### Public booking pages and customer ids (21 Dec 2026, Keren's Option B, sql/2026-12-21_public_client_tokens.sql)
- public_get_client_id() still finds or adds the customer from the details typed, but returns a one-time token (table public_client_tokens, no policies, good for 30 minutes, tidied after a day), never the customer's id.
- Trigger before_a_public_client_token (BEFORE INSERT on game_bookings, runs before the other booking checks): for the public key, swaps the token for the real client id; any other client id is refused with "Please refresh the page and try again, or call us".
- public_log_client_contact() takes the token from the public pages (staff logins and the service key may still pass a real id) and adds a last line "🌐 Sent from the website form".
- booking_widget and booking_widget_classic needed no change: they pass on what public_get_client_id returns. Tested 21 Dec in a rolled-back transaction (token, real id, old token, no customer, message, staff booking).
- Gift voucher form (book/gift_voucher_request.html) also saves the token, as vouchers.client_id. On 21 Dec only game_bookings swapped it back, so every online voucher request failed from 21 Dec 8:50pm NZ to 22 Dec 12:20pm NZ (database error: vouchers_client_id_fkey; two customers' requests lost). Fixed 22 Dec on Keren's Option A (sql/2026-12-22_voucher_request_client_token.sql): the same trigger, before_a_public_client_token, now runs on vouchers too. Website inserts only; staff and POS vouchers unchanged. Tested on the live database and rolled back: token becomes the real customer, a made-up id is refused, the request message is still logged.
- Every customer page that uses public_get_client_id: booking_widget, booking_widget_classic (game_bookings and public_log_client_contact) and gift_voucher_request (vouchers and public_log_voucher_request). If a new page saves a customer link in another table, add the same trigger to that table.
- Game wishlist form (public_submit_wishlist) saves the request itself, so it turns the token into the customer's id with public_client_from_token() before saving, and passes the token to public_log_client_contact(). Fixed 26 Dec 2026 (sql/2026-12-26_wishlist_form_saves_again.sql); requests failed from 21 Dec until then.
- Not covered (Option A, later): a human check (Cloudflare Turnstile) to stop scripts filling free times. Someone who types a customer's real email can still book or send a message under that customer, as on any booking form.

### Money records (21 Dec 2026, Keren's Option B, sql/2026-12-21_money_records_lock.sql, POS 1.11.0, front desk 1.14.0, Task Hub 2.21.0)
- can_manage_money() = is_admin_or_manager() or is_owner().
- products: staff read and update; insert and delete need can_manage_money. Trigger guard_products_update lets other staff change only stock_qty (and updated_at).
- quick_sales: staff read, insert, update; delete needs can_manage_money. Trigger guard_quick_sales_update lets other staff change only notes.
- vouchers: staff read and update; insert by other staff only as status 'requested' with nothing paid or used (the public request policy is the same shape); delete needs can_manage_money. Trigger guard_vouchers_update lets other staff change only status between active and used, used_at, used_on_booking, client_id, notes, design_image_path and design_sent_at. No staff login (auth.uid() null: edge functions, cron) is not checked.
- activate_voucher_with_pin(voucher, staff, pin, paid_amount, how_paid, paid_at, ref): for non-money logins needs front_desk ticked, refuses giveaway or $0, checks check_staff_pin, sets btb.voucher_pin_ok for the update, marks a 'requested' voucher active and adds "Marked paid by NAME (staff PIN) DATE" to notes. POS uses it for Mark paid and for Paid now on a new voucher (inserted as requested, then marked paid); the voucher email right after reuses that PIN (2 minutes, only when an email is going).
- Client statuses from vouchers (trigger trg_voucher_client_status, after insert or update of status, paid_at, design_sent_at; sql/2026-12-14_voucher_client_status.sql, changed 22 Dec 2026 by sql/2026-12-22_voucher_sent_awaiting_payment_status.sql): a voucher counts as paid when paid_at is set and status is active or used, so every way of paying (POS PATCH, activate_voucher_with_pin, record-payment, insert as paid) is covered. On paid: "Voucher sent - awaiting payment" (status_1797391505486) becomes "Voucher paid for & sent" (status_1796620246137); "Awaiting payment" (status_1796606867543) becomes "Voucher paid for & sent" if design_sent_at is set, else "Fully paid" (status_fully_paid), which turns into paid & sent when the design is emailed. Skipped when the client has another voucher with status requested, or Awaiting payment / Deposit paid in auto_statuses (from bookings). On unpay (back to requested): paid & sent goes back to "Voucher sent - awaiting payment" if the design was emailed, else "Awaiting payment". Only clients.statuses changes (not the old single clients.status). Errors are only warnings, so a voucher always saves. Status ids are from settings.btb_statuses; if one of these statuses is deleted or remade there, the trigger needs the new id.
- enquiry_templates: writes need can_manage_money.
- cl_cashups: direct insert needs can_manage_money; front desk and Task Hub save through save_cashup_with_pin(staff, pin, row), which checks the PIN and sets done_by to that person.
- Tested 21 Dec 2026 as Jorja (casual GM), the front desk login and an owner, inside a rolled-back transaction.

### Past customer code lock (26 Dec 2026, Keren's Option A, sql/2026-12-26_past_customer_lock.sql, btb-admin v35)
- On or off: past_lock_settings.enabled (days 30, minutes 60). Switch with select past_lock_switch(true or false) in the SQL editor, only on Keren's word. It refuses to switch on until every active owner has a working code. false is the full undo: everything visible, old booking notes put back.
- Open customers = past_open_client_ids(): added, booked (any status) or a message since past_lock_since(), or an open to-do. Everyone else is past.
- Rules (restrictive, do nothing while off): past_lock_clients, past_lock_messages, past_lock_activity (past_log_visible), booking_private_read. past_unlocked() = is_owner() and a row in past_lock_unlocks for this login's session_id that hasn't run out, so an unlock covers one device only.
- Codes: normal authenticator codes (TOTP, SHA-1, 30 seconds, one step either side, never twice) checked by _past_check_code; secrets in Supabase Vault, devices in past_lock_devices. 5 wrong in 15 minutes or 20 in a day means a wait. Supabase's own 2-step login isn't used because it signs the person out of every other device each time a code is typed.
- First device only while the lock is off; more devices only after a code. If an owner loses every device: with their yes, delete their past_lock_devices rows in the SQL editor, switch the lock off, let them set up again, switch it on.
- Staff bookings: staff_find_client_id(email, phone) gives only the id, and lets that login link that one customer for an hour (past_lock_lookups, 20 an hour). Trigger before_past_client_guard stops a login opening a past customer by putting a booking on them without it. Online bookings are not affected.
- Old booking text (notes_when_booked, staff_notes, gm_notes, special person, venue, deposit_ref, photo group) of past customers, and of old bookings with no client, moves to booking_private by past_lock_tidy() (nightly, job past-lock-tidy) and goes back when the customer returns. These moves are left out of the Activity log (btb.skip_activity).
- booking_history(ids): past games, times, clues, game master log and the client's notes for bookings from a week ago onwards that the login can see. No phone or email.
- Not covered: details typed on invoices, waivers, vouchers and quick sales; the Supabase and GitHub logins and the nightly backups, which need their own 2-step login; edge functions (service role).

### Extra locks added 20 Dec 2026
- Casual game master logins (Dean, Sean, James, Janet, Jorja, Nadia) can't open or resend booking confirmations or email any address; they see "Please ask Keren or Joolz". Front desk, Liam and owners are unchanged.
- Shift claim and unclaim: staff can change only who has a shift, its status and the reason.
- Customer-message alerts to owners stop at 10 an hour; the messages are still saved.
- Archived staff documents: staff can download only live documents meant for them.
- Online bookings: the database sets the deposit from Booking config and notes any change.
- The "Booked" client tag is kept automatically by the app (hand-ticked ones are removed).
- Code files under /test/ can't be opened from the web (the server's GitHub copy stays there for deploy.sh).
- The server's git folder in /test/ (/test/.git) can't be opened from the web either (deploy.sh, app review 20 Dec 2026).
- Product names, categories, sub-names, descriptions, notes and pictures are shown as plain text on POS (1.9.65) and Settings > Products (btb_app 16.9.1), so text typed into a product can't run as code on another login's screen.

## Database tables

### Bookings and customers
- game_bookings: every booking, request, waitlist, enquiry, hire and package row (group_booking_id links a package). Holds price (total_amount), deposit fields, payments (JSON), tags, game masters, hire fields, public_token, created_by_staff, time_tbc.
- clients, client_interactions (emails, calls, notes, to-dos), game_wishlist, waivers, vouchers.
- game_guides, game_guide_runs, game_guide_edits, room_screens, room_now: see Game guide and players' screen.
- kept_deposits: deposits from cancelled bookings, waiting for or moved to a new one (see Deposits moved to a new game).
- booking_private: old booking notes of past customers (see Past customer code lock). past_lock_settings, past_lock_devices, past_lock_unlocks, past_lock_tries, past_lock_lookups: the lock itself, no direct access.
- booking_request_offers: who was asked to run a requested booking.
- cal_events: meetings and appointments on the calendar.

### Money
- quick_sales (POS product sales), products (shop items, stock, cost), invoices, invoice_requests, receipts (category text from 24 Dec 2026, not used by the page since v1.3.1), receipt_lines (category text from 24 Dec 2026: an added category, saved with line_type 'other'; the built-in ones are line_type stock/props/expense/other), receipt_categories (24 Dec 2026: added item categories on the Receipts page; one whose name matches a built-in type, e.g. For resale, isn't shown twice; name, active, sort_order, created_by_name; owners, admins and managers can read, add and change, no delete; sql/2026-12-24_receipt_categories.sql), cl_cashups (done_by is the person whose staff PIN was typed, from 20 Dec 2026: btb_staff_pin.js, check_staff_pin; front desk 1.12.0, Task Hub 2.13.1; from 21 Dec saved through save_cashup_with_pin, see Money records).
- next_invoice_number() and invoice_number_seq carry on from Xero numbering.
- sync_invoices_from_booking keeps invoices in step with booking payments.

### Staff and rosters
- staff, staff_game_training (running and reset levels; can_parts = welcome / room / debrief someone can do alone, with parts_set_by and parts_set_at), staff_pins, staff_documents, staff_document_reads, staff_calendar_feeds.
- assigned_shifts (shifts, status open/taken/offered), shift_offers, staff_shifts (routine shift times), timesheets (timesheet_paid_time works out paid time), hours_requests.
- Availability: staff_free_times, staff_free_day_overrides, staff_week_confirmations, staff_availability, staff_recurring_availability, staff_recurring_blocks, staff_calendar_busy, staff_calendar_busy_details, staff_recurring_event_review, staff_week_email_log.
- Shift list day headers (staff_portal 2.15.3): renderAdminShifts() draws each day with shiftDayButton(); addShiftOnDay(date) fills in newShiftDate only and moves to #newShiftCard; backToShiftDay() goes back to the day (data-day). Same form and same save as before; no database change.
- Changing a shift from the Shift list (staff_portal 2.16.0): openShiftFromList(id, all) opens the Week plan's editor (rosterEdit, rosterRenderEditor, rosterSaveShift) in #shiftEditPanel; saveWholeShift() saves the day, times and notes for everyone on a shift. shiftGroupRows() treats people as one shift only while slot_group_id, day and times all match. trg_keep_hand_edited_shift turns auto_gm off when an owner's booking shift is changed by hand. No database change.
- Store tick (staff_portal 2.19.0): assigned_shifts.store_open (default true) is "Store open when no games are on". The pages send it only when it is unticked or changed; changing only the tick sends no notification. The is_shop_duty column is old and not used.
- Shared games (29 Dec 2026, sql/2026-12-29_shared_games.sql, undo beside it): game_bookings.gm_parts is {welcome, room, takeover:{id, after}, debrief}, where after is minutes from the start. Empty means everyone in assigned_staff_ids is there for the whole game. btb_gm_parts.js (btbParts) cleans it, writes the words and boxes, and gives each person's own minutes; btb_app.html, btb_calendar_new.js, staff_portal.html, front_desk.html and control_room.html all use it. tidy_gm_parts takes out anyone who is unticked. The welcome is the first 15 minutes and the debrief the last 15: the number is in btb_gm_parts.js (EDGE) and in gm_part_span, so change both. sync_owner_gm_shifts uses gm_part_span. The public key can't read or write gm_parts. The phone widgets and the phone calendar feed still list the names only.
- Shared online bookings: sharedRoomPair() in booking_widget.html (from 1.8.18) offers a time when someone rostered on can run the room and an owner with exactly one other in-house game can do the welcome. It sends [owner, room person] in assigned_staff_ids. check_online_booking_clash checks it all again through gm_shared_room, fills in gm_parts itself, and skips the clash check for that owner only. Keep the two the same.
- sync_owner_gm_shifts makes owners' shifts from their game master bookings (30 minutes either side); hand-made shifts are never changed. A game that a hand-made shift covers from start to finish is left out, so no small extra shift is added for the reset. trg_fit_owner_auto_shifts (on assigned_shifts, after insert/update) runs it again when a hand-made shift lands on an automatic one (sql/2026-12-29_owner_shifts_fit.sql).
- createShift() and adminAssignShift() (staff_portal 2.16.1) look up the person's shifts that day with shiftsOnDay() and refuse an overlap; automatic owner shifts don't count.

### Task Hub
- cl_areas, cl_templates, cl_items, cl_runs, cl_answers, cl_issues, cl_issue_steps, cl_incidents, cl_hazards, cl_todos (owners_only, assigned_staff_id, photo_path: path in the task-photos storage bucket under todos/, added 20 Dec 2026).
- Checklists in Excel (29 Dec 2026): btb_checklist_file.js (loaded by task_hub.html) makes the file with ExcelJS 4.4.0 and reads it with SheetJS 0.18.5, both from cdn.jsdelivr.net when first needed. Each row carries its cl_items id, each teal bar carries LIST + the cl_templates id, and the hidden sheet 'App copy' holds every item as it was at download, so the comparison is against that copy and an older file can't undo later changes in the app. Saving is one request to cl_items (on_conflict=id, merge-duplicates), so all of it goes in or none of it does; it needs can_edit_task_config() like the editor. Items taken out get active=false, never a delete. Owners' jobs and lists moved to To-dos are left out. raises_issue_when holds one answer, or several joined with ', ' (task_hub 2.26.0; choices can't contain commas); raisesOn() is the one place an answer is matched. Every change shows in the Activity log.
- Older task tables kept for history: task_templates, task_template_fields, task_instances, task_instance_responses, task_checklist_types, daily_task_categories, daily_task_instances, general_task_tags, general_task_templates, general_task_instances, personal_tasks.

### Website and settings
- site_rooms, site_faqs, site_reviews (read by the website through public_site_* functions). For a room with book_game_id, the website ignores typed facts with the icons time, players and price and uses the game instead. site_rooms.html gameFacts() copies the website's rule (HR() in live-site/assets/index-*.js): change both together. Per-person prices are the lowest tier with "From" in front (28 Dec 2026).
- The website's own pictures and site-text.json (28 Dec 2026): SITE_FILES in btb_app.html and site_rooms.html is '/' on btbescaperooms.co.nz (the live website's own files), '/test/new-site/' on pages.dev and 'new-site/' elsewhere. deploy.sh doesn't copy new-site into /app/.
- Hire settings kept in btb_booking_config, by game id: hireNotes (the note about the time; btb-booking-confirmation v1.10.0 reads it for hired-out bookings) and hirePricePlayers (number of players whose price is the hire price; syncHirePrices() works out games.hire_price from it on loading and whenever prices change).
- settings keys: btb_booking_config (hours, slots, rules, website wording siteText, photos sitePhotos, business details), btb_booking_text, btb_games, btb_pos_categories, btb_shift_times, btb_statuses, btb_tags, btb_training_statuses, btb_control_room_pin, front_desk_privacy_code, btb_login_roles.
- games table and settings btb_games are both written when games change; keep them in step.
- email_blocks and email_presets: email paragraphs and ready-made emails. enquiry_templates: email templates (includes "Gift voucher payment reminder", added 22 Dec 2026, which uses the voucher fill-ins).

### Logs
- activity_log: every add, change and delete (log_activity trigger on every app table), owners only, never cleared automatically.
- error_logs: page errors, shown in Settings › Errors.
- help_alerts, push_subscriptions.

### Storage buckets
- Public: game-photos, site-photos. Game photos and thumbnails are shrunk to webp in the browser before upload (uploadGamePhoto, 1800 and 800 wide at most; the original goes up if that isn't smaller, or for gif and svg). Email photos stay jpg on purpose, because customers keep them, and voucher pictures stay png, because some email programs can't show webp.
- Private: receipts, staff-documents, task-photos, voucher-designs, email-photos, game-guides.
- email-photos (30 Dec 2026): photos sent in customer emails, JPEG only, 5 MB each, named <client_interactions id>/<n>.jpg and listed in client_interactions.photo_paths. Only btb-admin adds files. Policy email_photos_read lets a login open a file only when it can see that message, so the messages rules (own games, front desk days, past customer lock) cover the photos. Nothing deletes them automatically; deleting a client or message leaves the files, which no login can then open.

## Edge functions (Supabase)

The code of every function is kept in edge-functions/ in this repo. On 22 Dec 2026 (security plan Option 4, Keren's pick) all 18 live functions were checked against these copies: the names match, and btb-booking-confirmation, booking-request, weekly-availability-email, customer-alert, today-request and shift-offer were compared with the live code and hold the same code. No secrets are in the code; keys come from Supabase secrets (Deno.env). When a function is deployed, save the same code here in the same change.

### Staff-facing
- btb-admin: staff actions that need the private key (roles, logins, voucher emails and designs, POS receipts, confirmation email preview/send, help push, client emails).
- staff-accounts: archive, bring back, delete, new password at next login.
- shift-offer: offer, withdraw, look and answer a shift offer (answer page shift_offer.html).
- btb-notify: phone notifications for logged-in staff.
- today-request: time requests for today (alert owners; accept, decline, suggest).
- booking-request: requested bookings; reminds owners after 6 hours; cancels an unanswered request 6 hours before the game.
- btb-smart-devices: Grid Connect plugs and cameras through Tuya (needs TUYA_* secrets).

### Customer-facing and background
- btb-public: no login; voucher check and redeem, invoice form, invoice request, invoice view (checked against the private token).
- btb-booking-confirmation: confirmation emails (single and package), deposit and booking policy. v1.11.0 (28 Dec 2026): hired-out rows (play_location 'hire') get hireLines() (dropoff/pickup method and time, gm_attends) in place of the BtB questions, and hireGroups() puts rows with the same venue and arrangements together. Empty fields are left out. A pick-up time earlier than the start is the next day, as on the calendar. time_tbc shows 'To be confirmed' and makes an all-day calendar entry. A group with both kinds gets both parts and one .ics for each place. Preview, send and re-send all use this function, and there is no other customer email about a hire.
- customer-alert: alerts owners when a customer writes in.
- btb-inbound-email: customer emails into client history.
- calcom-booking-intake and fillout-intake: older intake from cal.com and Fillout.
- booking-calendar-feed: private phone calendar links (c=mine, c=all).
- sync-calendar-availability: reads staff calendar feeds into busy times (recurring events only once approved).
- weekly-availability-email: the Sunday availability email (owners can resend from My week).
- bookings-safety-copy: emails the next 7 days of bookings to the BtB Gmail at 7am and 1pm, in case Supabase is down.
- cleanup-task-photos: deletes old checklist and issue photos.

### Secrets
- Kept only in Supabase (and Cloudflare for the booking fallback): RESEND_API_KEY, VAPID keys, FILLOUT_WEBHOOK_SECRET, RESEND_WEBHOOK_SECRET, TUYA_*. They would need re-entering if the project were rebuilt.

## Scheduled jobs (pg_cron)
- booking-request-check: every hour at :20.
- bookings-safety-copy: every hour at :10 (sends at 7am and 1pm NZ).
- cleanup-task-photos-daily: 3am UTC.
- sync-calendar-availability: every 20 minutes.
- weekly-availability-email: every hour at :05 (sends on Sunday).
- client-auto-statuses: once a night (13:30 UTC).
- past-lock-tidy: once a night (13:40 UTC), moves or puts back old booking notes; does nothing while the lock is off.
- The current list is in sql/cron_jobs_current.sql.

## Other services
- functions/api/booking-fallback.js: Cloudflare Pages function for the booking page's backup request form when Supabase is down.
- Google Calendar / phone calendar feeds, Resend, Tuya, cal.com (older), Fillout (older).

## Monitoring and checks

### Outage alerts (UptimeRobot)
- Free UptimeRobot account in Keren's name, signed up with her BtB business email (set up 20 Dec 2026). Sign in at uptimerobot.com.
- Two HTTP monitors, each checked every 5 minutes: "www.btbescaperooms.co.nz" (the website) and "BtB Database" (Supabase).
- BtB Database calls the Supabase REST API for one row of the settings table, with the publishable key (sb_publishable_…) in the address as ?apikey=. If it ever needs re-entering, copy the key from Supabase › Project settings › API keys. The long legacy anon key failed when pasted there.
- A "401 Unauthorized" on BtB Database means the key in the address is wrong, not that Supabase is down. Supabase › Logs (edge logs) shows UptimeRobot's checks.
- If the public settings rule (anon_select_public_settings) is ever changed, BtB Database will show as down.
- Alerts go to Keren by email and to the UptimeRobot phone app, when a monitor goes down and when it's back up. Test notification worked 20 Dec 2026.

### Checks Claude runs
- BtB website check: every day at 9:23am NZ a quick booking-calendar check, and a full check on Fridays. It posts in Claude only if something is broken.
- Monthly security check: first Monday of each month at 9:37am NZ (first run 4 Jan 2027).

### If Supabase is down
- The booking page shows a backup request form (Cloudflare) that emails Keren and Joolz only; the customer gets no email and the screen says so.
- The BtB Gmail gets the bookings safety copy at 7am and 1pm NZ (label "BtB Safety Copy").

## Looking after it

### Making a change
- Pull first; another session may have pushed.
- Bump BUILD_VERSION and add an entry to VERSIONS.md (no long notes in the page itself).
- Database changes go in sql/ as a dated file and are applied in Supabase only with Keren's OK.
- Edge function changes: deploy in Supabase and save the source in edge-functions/.
- Never remove a feature without Keren's yes; replacing it with one that does more is fine.
- Dark text, strong contrast (main #111827/#374151, secondary #4b5563, teal headers #07b4c5 with navy text #1a1035).

### When something goes wrong
- Settings › Errors shows page errors from the last 14 days. Its card and the Activity log card are at the bottom of Settings, just above About (btb_app v16.10.1, row id settingsLowerCards; the row hides itself when neither card is shown).
- Settings › Activity log shows who changed what.
- If Supabase is down: the booking page shows a backup request form, and the BtB Gmail has the bookings safety copy (label "BtB Safety Copy").
- The GitHub repo is public for now; nothing secret belongs in it.
