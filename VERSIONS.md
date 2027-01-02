# BtB App Suite — Version Log

This file is the source of truth for current build versions across all app files.
Updated automatically whenever a file's `BUILD_VERSION` is bumped and pushed.
Newest entry per file goes at the top of that file's list.

---

## Joined for one pull (3 Jan 2027): READY, NOT LIVE. Waiting for Keren's yes
The next four entries together, on the branch claude/joined-jan3. Pages changed by more than one of them get a number of their own here
btb_app 16.29.0, task_hub 2.35.0, control_room 48, help.html (built once from both guides), technical guide. No database change
- Calendar: when two months are on screen, the room checklists are asked for once, not twice, so the reset and set-up tags come in sooner. What they say is unchanged
- Nothing removed

## Overnight health check (3 Jan 2027): READY, NOT LIVE. Waiting for Keren's yes
Keren: "check app again for speed as it seems to be a bit slower", "make an app better, faster, more secure, nicer". Each part below is its own change, so she can say yes to one and not another
btb_app 16.28.0, btb_calendar_new.js 1.2.4, staff_portal 2.20.1, control_room 47, reports 1.3.3, clients 1.5.50, clients_mobile 1.3.43, pos 1.14.3, smart_devices 1.0.6, waiver 1.0.13, game_wishlist_form 1.1.5, gift_voucher_request 1.1.18, help.html, both manuals. No database change
- Quicker: the new calendar look had waited for its styles to be fetched a second time since 29 December. Now they're fetched once, early. Its fonts come from our own website. At the start and end of a month, both months are asked for together. Opening asks the database 4 to 5 fewer questions
- Safer: staff names and payment labels are always shown as plain words. One booking whose saved lists can't be read no longer stops the ones after it from showing. Reports' charts, the camera player and POS's wishlist QR code come from our own website
- Long lists: Clients, Client Inbox and Reports show everyone once there are more than 1,000
- Easier to read: teal, orange and grey words on light backgrounds are darker, and white words on teal buttons are now dark. Colours only
- Nothing removed

## Set up, reset and shut down: several games in a row (3 Jan 2027): on a branch, waiting for Keren's yes
task_hub 2.34.0, btb_app 16.28.0, front_desk 1.20.0, control_room 47, help.html, both manuals. No database change
- Keren: "think really hard about the setup/reset/shut down flow. I'm not sure if I have 3 sherlock's in a row, whether they still thing room hasn't been shut down or set up"
- Task Hub's room circle picked the set-up that was made first, so with a 6 PM game booked before a 1:30 and a 3:00, it offered 6 PM's set-up and the tick went to 6 PM. It now offers the next game's only
- While a game is on, Task Hub, the calendar and front desk no longer say that room needs a reset or a set-up
- A game that finished early: a reset or shut down started by hand now belongs to that game, so it isn't asked for again at the booked end
- A game moved, cancelled, or added in between: set-ups, resets and shut downs follow the change
- Who did it: a name chosen or written in was lost when the maintenance question was answered after it, and the login's name was saved. It's kept now
- Who did these? says the jobs are done and only need a name, and no longer looks overdue
- Front desk: Not set up shows before Task Hub has been opened, and never beside Room ready
- Nothing removed

## Add a job: an icon for the phone's home screen (3 Jan 2027): NOT LIVE, waiting for Keren
Keren: "thinking of a very quick way to add a todo to task hub when I'm not at work but think of something. Needs to work on android and iphone - widget? Click to type in todo and very basic settings?", then "Try the icon first"
add_job.html 1.0.0, add_job_sw.js 1.0.0, btb_add_job.js 1.0.0, manifest_add_job.json, add_icon_*.png (all new), deploy.sh, task_hub 2.34.0, help.html, both manuals. No database change
- Tap the icon, type, press Add. Starts on Me, any time. Joolz, both owners, staff, or one person, and a day, are one tap each
- Who will see the job is written above the Add button every time, and it goes back to Me after each job
- No signal: the job is kept on the phone, says it isn't in Task Hub yet, and goes in later without doubles
- Task Hub's own Add a job box works exactly as before. Its rules moved to btb_add_job.js so both places follow the same ones
- Nothing removed

## Technical guide: the two nightly backups take turns (2 Jan 2027): ready, not live yet
help.html, technical guide. No page, script or database change
- The technical guide now names both nightly backups (database and receipts) and says that one waits for the other. The change itself is in the private btb-backups repo and was live from 2 Jan 2027

## Sign-in code for admins (2 Jan 2027): NOT LIVE, and switched off until Keren says so
btb_two_step.js 1.0.0 (new), btb_role.js 1.2.0, btb_nav.js 1.3.0, btb_past_lock.js 1.0.1, activity_log (one label), help.html, both manuals, Android widgets 1.8.0
Database: sql/2027-01-02_sign_in_code.sql (and its undo). Staff functions: btb-admin v38, staff-accounts 1.0.1, btb-notify 1.0.1, btb-smart-devices 1.0.1, shift-offer 1.4.1, today-request 1.0.3, weekly-availability-email 1.2.1
- Keren picked Option A: sign in as usual, type 6 numbers from a phone app, and remember that phone or computer for a while. "My sister struggles with having to do extra work to login so want to make it very easy"
- More > Sign-in code (owners and admins): set up, remember this device, devices that don't ask, lost phone, and help someone sign in
- An iPhone keeps the code in its own Passwords app, so no extra app
- One set-up does both signing in and past customers
- The database itself refuses an admin login with no code. Staff and front desk logins are never asked
- Nothing removed. Order for going live: database file, staff functions, then pages; then each owner sets up; then the switch

## Quicker to open, second round (2 Jan 2027): live on Keren's "Happy for both to go live"
Keren: "see if you can make app faster again overnight". Her rules for it: "Do not remove any features", "Make sure I am still cyber safe"
btb_role.js 1.1.0, deploy.sh, app.htaccess, book.htaccess, help.html, technical guide. No database change
booking_widget 1.8.22, staff_portal 2.20.0, task_hub 2.33.0, pos 1.14.2, front_desk 1.19.1, reports 1.3.2, clients 1.5.49, clients_mobile 1.3.42, invoices 1.8.13, control_room 46 (the other staff pages only ask for the new btb_role.js)
- Pages ask for their information as they start to open, not after they have loaded. Same login, same rules, and the same questions
- Staff Portal shows your name and the date sooner, and Task Hub reads today's jobs at the same time as it makes any that are missing
- Phones and computers keep scripts and styles without checking each one at every opening. An update still shows as soon as it's pulled
- Task Hub opens in about 0.7 seconds instead of 1.1, Client Inbox 0.5 instead of 0.8, Staff Portal, POS, Clients and Reports 0.1 to 0.2 quicker (made-up data of the real size, slow phone)
- Nothing removed. booking_widget_classic is unchanged

## Game guide: Sherlock's reset, with photos (1 Jan 2027): live on Keren's "Happy for both to go live"
game_guide 1.19.0, control_room 45, help.html, both manuals. No change to tables. The photo list (RL) is added to Sherlock's guide in the database, and isn't in GitHub
- Keren: "Have you done a reset?", "Using my reset checklist in app as well as what you have now"
- Reset the room after the game, in Sherlock's guide: the room's own reset list from Task Hub, with a photo beside each group of jobs. One list, so there is nothing to keep in step: words, order and jobs switched on or off come from Task Hub each time, and a tick in either place is the same tick
- Finishing stays in Task Hub, one button away
- Owners, admins and managers can change the photos, titles and Please check notes
- Nothing removed. Sherlock's checklists and Task Hub are unchanged. The Cube and Pirate Chest work the same as before

## Game guide: Sherlock, with two rooms (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.18.0, control_room 44, help.html, both manuals. No database change. The guide's own file (answers, hints, photos) isn't in GitHub: Keren loads it from a Sherlock booking
- Keren: "Yes, start the guide"
- Two big buttons over the photos switch between the first and second room, each saying what can be done there now. The photos and Look inside buttons follow. Marking the step that lets them in moves to the second room by itself
- A guide file can bring hint slides with it, added only to puzzles that have never had any. Sherlock's has hers from Hints 2026 new
- Add a photo asks which room it's in, for a game with rooms
- Found on the way: on the page with all the photos, the boxes on a tall photo were drawn in the wrong place. The boxes themselves were right
- Nothing removed. The Cube and Pirate Chest look and work the same. Sherlock's set-up, reset and shut down lists are unchanged

## Set up, reset and shut down: the right game gets the tick (1 Jan 2027): live on Keren's "Put it live"
btb_app 16.27.0, btb_calendar_new.js 1.2.3, task_hub 2.32.0, front_desk 1.19.0, control_room 43, help.html, both manuals. No database change
- Keren: "setup stays marked as not done even when room started (impossible) and then if I set it to setup during the game, it marks the next hand as setup too. Check thoroughly if these work properly, when being ticked off on calendar view or task hub", "Check all three"
- Not set up now goes when the game starts, also when its timer is started early or the calendar was left open
- A set-up ticked late, or taken as done late, no longer marks the next game as set up. The same fault made rooms show as reset when they weren't, on the calendar and in Control Room
- Task Hub's checklist said a set-up was "after" a game. It now says which game it's for, and opening one that was taken as done asks who did it
- Found on the way: front desk said Room ready before the reset job was made, and Not set up on finished games; a casual game master's Task Hub couldn't see other people's games, so it could make a shut down that wasn't needed; jobs were missed if nobody opened Task Hub
- Nothing removed

## Game guide: the players' QR code works in Practise (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.17.0, room_screen 1.5.0, control_room 42, help.html, both manuals. Database: sql/2027-01-01_practice_phones.sql first (undo file beside it)
- Keren: "In game guide the qr code doesn't work". It showed "The QR code didn't load. Check the internet and try again". The code is made from the booking, and Practise has none, so it could never work there. Real games weren't affected
- A practice now gets its own code. The phone sees that practice's screen only, for up to 12 hours or until the practice is closed. It's kept apart from real games

## Game guide: pop-up words wrap and sit above the mouse (1 Jan 2027): live on Keren's "Yes"
game_guide 1.16.0, help.html, both manuals. No database change
- Keren: "on quick messages, the tooltip that appears is one line which is hard when it is long. Could it wrap, and also be above the mouse instead of under?" Every button in the guide that has pop-up words now does this. Right at the top of the window there's no room above, so they go under the button there

## Game guide: the Time left button just says Time left (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.15.1, help.html, both manuals. No database change
- Keren: "I want to edit the quick messages so a shorter message (like Time left: you have 71 minutes left) can show for me as just time left". The players still see the minutes
- Keren: "where is it that i download the excel file to edit nudges?" The staff guide now says where: Edit the guide, Hint slides, Download to Excel

## Game guide: upload a font, pale purple page while editing, and a clearer text box (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.15.0, btb_room_screen.js 1.7.0, room_screen 1.4.0, help.html, both manuals. Database: sql/2027-01-01_game_guide_fonts.sql first (undo file beside it)
- Keren: "i like the fonts you have already, but i want to be able to upload a new font". Owners, admins and managers can add one, for both games
- Keren: "doesn't quite seem right with editing text box. it doesn't seem to save and clicking taking the text box off does what?" Saving worked (one box was in the database), but Take the text box off looked like the way to finish and threw the box away. Now there is Done moving it, the other button says what it does and can be undone, and Not saved yet shows at the top
- Keren: "maybe when i'm in editing mode, the page background changes from white". It's pale purple
- Keren: "and the preview isn't quite right". The background stopped partway down: the height limit for photos in a window cut it off
- Found on the way: short messages came up behind an open window, so they were hard to see. Now they're in front

## Game guide: a colour or font for some words in a hint (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.13.0, btb_room_screen.js 1.6.0, room_screen 1.3.3, btb_hint_file.js 1.0.3, help.html, both manuals. No database change
- Keren, asked which marks to add: "diff colour, diff font". Highlight words, pick a colour or a font. Changing only part of a marked piece works too, for size as well

## Game guide: see a hint live while you edit it, and line up chosen lines (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.12.0, btb_room_screen.js 1.5.0, room_screen 1.3.2, btb_hint_file.js 1.0.2, help.html, both manuals. No database change
- Keren: "when i'm editing a hint, i need to see the live results". The preview was at the bottom, in a part that could be closed. Now it's beside the words on a computer and above them on a phone, and stays in view
- Keren: "can i also align highlighted text". Left, Centre and Right for the lines chosen, in the same hint as lines that stay as they were
- On a phone, Edit this nudge opens the same form, so it has the preview and every look choice. The old small box there only had the words and title

## Game guide: small gaps between paragraphs in a clue, smaller words, and Save at the top (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.11.0, btb_hint_file.js 1.0.1 (one more line of help), btb_room_screen.js 1.4.0, room_screen 1.3.1, help.html, both manuals. No database change
- Keren: "When i put a line space in a clue, can it automatically be a half line as I want little spaces inbetween each paragraph". An empty line now shows as half a line, on the players' screen, the preview, and the hint lists. The saved words don't change
- Keren: "I also want to be able to have some text smaller than others, eg the hint is larger, and the which padlock it opens is smaller". Choose the words, press Make chosen words smaller
- Keren: "when i'm editing a hint it has cancel in bar at top, could save go there too". Save is in both places, and the note that something isn't saved shows at the top too

## Game guide: a hint can have its own text box (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.10.0, help.html, both manuals. No database change, and the players' screen page stays as it is
- Keren: "when i edit a slide and customise look, is it possible to edit/change the text box so i can make it reflow". Change the text box, in a hint's own look: drag it and size it on the preview. Nothing removed

## Game guide: quick buttons with sounds, and editing kept apart from running a game (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.9.0, room_screen 1.3.0, btb_room_screen.js 1.3.0, control_room 41, help.html, both manuals. Database: sql/2027-01-01_game_guide_hints.sql, run 1 Jan 2027 (undo file beside it)
- Keren: "there needs to be a difference between running a game, and editing. All gamemasters can add clues & save to list. Only owners/managers can delete clue - others can mark as wanting to delete." The edit buttons are behind Edit the guide.
- "a small button be put in teal border saying any time", with Yes, No, Well done! and STOP, each with a sound: "these sounds need to be very quick to access".
- "send, and send & keep as small buttons to right of words type your own nudge", on a computer.
- "gamemasters can reword their own hints", "i want to see who added the hints": the database notes who added each one from now on.
- Changed for gamemasters, as asked: they can no longer reword someone else's hint or take one out, only ask.

## Game guide: hint slides, hints in Excel, photos and boxes you can edit (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.8.0, room_screen 1.2.0, btb_room_screen.js 1.2.0, btb_guide_edits.js 1.1.0, btb_hint_file.js 1.0.0 (new), task_hub 2.31.2, help.html, both manuals
- Keren: "we are used to ppt & having hints as slides", "Can you add a hint to tell them how much time they have left", "hints downloaded to excel/sheets and edited like my checklists", "edit title and text of every hint including the gentle, clearer ones".
- "there is nowhere to add new photo": reset steps can have more photos. "how do the hotspots get on there", "Can I edit the name", "Can I add a new photo to the top list": a page for the photos of the box, where boxes are drawn, moved and named.
- "an area where text can go", "size to fit if too big", "a tickbox ... fill the screen", full screen picture clues, and a hint's own font, size, colour and position.
- "double click on the item on image in order to have it completed": one click still opens the details. Nothing removed, no database change.

## Game photos made smaller when you upload them (1 Jan 2027): live on Keren's "Put it live"
btb_app 16.26.2, help.html, both manuals
- Keren: "if you mean photos of the games themselves, yes they can be shrunk", and "I need photos taken of groups to be usual jpg or png so customers can have them". Settings > Games, Photo and Thumbnail save as webp, much smaller. Photos sent to customers and voucher pictures are unchanged. Pictures already uploaded are not touched. No database change.

## Game guide: tick to mark done, click the clock to start and pause (1 Jan 2027): live on Keren's "Yes"
game_guide 1.7.0, help.html, both manuals
- Keren's five: the first of three bolts keeps its box open; Look inside scrolls to the photo; a tick box on each orange line marks it done; one click on the timer starts or pauses, a double click swaps counting down and up; Undo is beside Back. The tick boxes are small (Keren: "Smaller").
- The start and pause button is gone, on Keren's word: "Then can remove buttons to start and pause timer". +1 min and -1 min took its place on the phone. No database change.

## Old demo copy of the booking page deleted (1 Jan 2027, Keren: "I think we could delete the old copy of booking page code")
- btb-demo-files/booking_widget_demo.html (7,751 lines, made 27 Nov 2026 to try the new look). No page, script or link used it, and it couldn't be opened on either website. It stays in GitHub's history (last in 545bdff) if it is ever wanted.
- Kept: booking_widget.html, booking_widget_classic.html (the old look), the small forwarding page booking_widget_demo.html that the website's links use, and the rest of btb-demo-files.

## Quicker to open (1 Jan 2027): live on Keren's "Yes"
Keren: "Overnight you need to see what you can do to make my app faster and more efficient in coding. Do not remove any features." and "Make sure I am still cyber safe"
btb_role.js 1.0.0 (new), btb_update_check.js 1.1.0, control_room_tw.css (new), font-*.woff2 (new), deploy.sh, manuals/page-history.md (new), tools/control-room-styles.sh (new), help.html, both manuals
btb_app 16.26.1, staff_portal 2.19.1, pos 1.14.1, task_hub 2.31.1, front_desk 1.18.2, clients 1.5.48, clients_mobile 1.3.41, client_profile 1.1.15, reports 1.3.1, invoices 1.8.12, receipt_capture 1.3.5, control_room 40, activity_log 1.0.9, shift_offer 1.1.4, site_faqs 1.0.11, site_reviews 1.0.10, site_rooms 1.0.10, smart_devices 1.0.5, booking_widget 1.8.21, booking_widget_classic 1.7.86, book/gift_voucher_request 1.1.17, waiver 1.0.12, game_wishlist_form 1.1.4
Database, run 1 Jan 2027: sql/2027-01-01_my_login.sql and sql/2027-01-01_faster_rules.sql, each with an _undo file. Checked on the live database straight after: all 11 logins see exactly the same rows as before in the 14 tables.
- Pages no longer download themselves twice at every opening, and a pull no longer makes every phone download the whole app again.
- "Who is this login?" is asked once per opening instead of 3 to 5 times, and of the database first when my_login is there.
- Clients shows its list without waiting for email templates. Control Room has ready-made styles. Customer pages and Receipts use our own copies of their fonts.
- Old build notes moved from inside 20 pages to manuals/page-history.md, word for word. Shared scripts have one ?v= number everywhere on these pages.
- No feature removed. Every login sees and can change the same things as before.

## Game guide: smaller words on a phone, answers showing, nudges reviewed at the end (1 Jan 2027): live on Keren's "Put it live"
game_guide 1.6.0, help.html, both manuals
- Keren: "it needs to be smaller again. Text is large on my phone. Keep size of box pics". Words are about a quarter smaller on Keren's phone. The big copy of their screen is lower down on a phone, after the quick messages, and a puzzle's Click when button sits right under its answer there.
- The answer always shows, in purple (Keren: it "doesn't need to be hidden"). It replaces the Show the answer button.
- Nudges typed in a game stay with that game, can be sent again, and at the end the guide asks which to keep. No database change.

## Game guide: a phone view that shows more (31 Dec 2026): live on Keren's "Put it live"
game_guide 1.5.0, help.html, both manuals
- Keren, with a screenshot: "Phone view. Can't see enough." On a phone the top is about half the height it was, and the box picture and every puzzle open to them come straight after it. The less used buttons are under More buttons. The computer view is the same. Nothing removed, no database change.

## Practise with a game guide, no booking needed (31 Dec 2026): live on Keren's "Put it live"
control_room 39, game_guide 1.4.0, help.html, both manuals
- Keren: "I think i need a way to open these and look at them without being in a game, I will need this for training gamemasters". Control Room has a Practise button for each guide, under the bookings.
- Nothing in practice reaches a real game, a real players' screen or the help alert. Owners, admins and managers can still change the guide itself from there. Nothing removed, no database change.

## Game guide: Keren's eight changes (31 Dec 2026): live on Keren's "Put it live"
game_guide 1.3.0, room_screen 1.1.0, btb_room_screen.js 1.1.0, deploy.sh, .cpanel.yml, sql/2026-12-31_players_phones.sql (run first), help.html, both manuals
- Small copies of the background and picture clues, or no background on other devices. The actual time on the teal bar. On a phone, a small view of their screen stays at the top. Clear msg, Hide timer and Full screen on one line. Quick messages and nudges can have a short name only staff see. Click a timer to swap it between counting down and up.
- A QR code players can scan, full screen. A player's phone shows its own game only, with nothing else to open. Nothing removed.

## Edit button in the game guide (31 Dec 2026): live on Keren's "Put it live"
game_guide 1.2.0, task_hub 2.31.0, activity_log 1.0.8, btb_guide_edits.js 1.0.0, sql/2026-12-31_game_guide_edits.sql (run first), help.html, both manuals
- Keren: "Joolz is doing this play and reset lists. How does she edit?" / "Yes, build it". Owners, admins and managers can change the words, answers and Please check notes of a game's steps, the puzzles' order and what each needs first (Keren: "Can Joolz change the order"), and its reset list (words, photo, order, add, take off).
- What they change is kept beside the guide, never inside it. The first words can come back, and a newer guide file keeps the changes. Nothing removed.

## Pirate Chest reset list (31 Dec 2026): live on Keren's "Put it live"
help.html, manuals/staff-guide.md
- The reset list is in the private guide, not in this repo. The staff guide says The Cube's and Pirate Chest's resets both open the guide's list. No page changed.

## Game guide for Pirate Chest (31 Dec 2026): on main on Keren's "Put it live"
control_room 38, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: make a game play guide for the pirate chest, like The Cube's. Control Room now offers "Add the game guide" on Pirate Chest bookings.
- The steps, answers and photos are in a private file that an owner loads in the app, never in this repo. No reset list yet. No database change.

## Task Hub: The Cube's reset opens the guide's reset list (31 Dec 2026)
task_hub 2.30.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: should this reset be the one that opens when chosen in tasks/rooms. "Yes, build it".
- One list, kept in the private guide, with the same ticks in both places. The maintenance question and photo stay at the end, and Finished marks the room reset. It asks first if some jobs aren't ticked. No database change.

## Game guide: reset list on its own (31 Dec 2026)
game_guide 1.1.2, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: when resetting, nothing is needed from the teal bar upwards, except a small back button. Those parts are hidden only while the reset list is open.

## Front desk on a phone (31 Dec 2026)
front_desk 1.18.1, help.html, manuals/technical-guide.md
- Keren: it annoys her when testing on her phone. Under 700px wide the top bar, yellow notice, games, tiles and pop-ups wrap to fit. Tablets and computers are the same.

## Game guide: top buttons on a phone (31 Dec 2026)
game_guide 1.1.1, help.html, manuals/technical-guide.md
- Keren: not looking good on phone. The buttons at the top now sit in even rows and their words fit. Back and the clock stay in view as you scroll. The computer layout is the same.

## Game guide: Reset the box after the game (31 Dec 2026)
game_guide 1.1.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren asked for a reset in the same style as the guide. A button at the top opens the reset jobs in order, with photos. Orange is to do, green is done.
- The jobs come from the private guide, never from this repo. No database structure change.

## Game guide: Quick messages label (31 Dec 2026)
game_guide 1.0.1, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: next to quick messages, add something like "goes straight to room when clicked". The label now says they go straight to the players' screen when you click them.
- Nudges staff have added show their first words on the button instead of My own 1, 2, 3.
- No database change to the app. Keren's own clues for The Cube were added to its private guide.

## Game guide and players' screen in Control Room (30 Dec 2026): on main on Keren's "Put it live"
control_room 37, game_guide 1.0.0 (new), room_screen 1.0.0 (new), btb_room_screen.js 1.0.0 (new), sql/2026-12-30_game_guides.sql (+ undo; run before the pages go up), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Wanting to do a system for the game master to use to help know where the group are and what they have done", then "Yes you can build into control room".
- A game with a guide (The Cube first) has an Open the game guide button in Control Room: photos of the box to click, what they can do now, nudges, a look inside each door, items found, and the time of every step.
- A players' screen in place of the PowerPoint: messages, picture clues, the timer, a background picture or looped video, and fonts, sizes, colours and positions. In a window on the same computer, or on a tablet linked with a code.
- The timer and Clues Given are the ones Control Room already has. Nothing removed.
- The answers and photos are not in GitHub. An owner loads them from a file inside the app.
- Live in the database since 30 Dec, before these pages went up.
- Not yet tried on a real screen: only a scripted play-through.

## Photos in emails to customers (30 Dec 2026) — on main on Keren's "Yes"
btb_email_photos.js 1.0.0 (new), btb_email_box.js 1.3.0, btb_app 16.26.0, clients 1.5.47, clients_mobile 1.3.40, edge function btb-admin v37, sql/2026-12-30_email_photos.sql (+ undo; run first, then the function, then the pages), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Can you make the app able to send photos".
- Add photos (and Take a photo on a phone or tablet) under the message, wherever the email box opens: a booking's Email, Clients and Clients (mobile). Up to 8, each with a ✕ to take it off before sending.
- Photos are made smaller on the device first, and the hidden details a phone stores in them, like where they were taken, are left out. They go as attachments.
- The message on the client's page says how many photos went, and shows them when it's opened. Tap one to see it large.
- Photos are kept in a private place. A login can open one only if it can see that message. Who can send emails hasn't changed.
- Pressing Send twice on the client pages now sends one email. An email with no photos goes exactly as before. Nothing removed.
- Live in the database and the btb-admin function (v37) since 30 Dec, before these pages went up.

## No help button over Save page text in Settings (30 Dec 2026)
btb_app 16.25.3, btb_help.js 1.2.4, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Take it off there too". The ? button is also hidden while Settings > Page Text is open. Help there is More > Help.
- The ? button is unchanged on every other screen. No database change.

## No help button over Save or Create login in Settings (30 Dec 2026)
btb_app 16.25.2, btb_help.js 1.2.3, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Take it off those too". The ? button is also hidden while Business details, Website wording, Booking Config or Logins & Roles is open. Help there is More > Help.
- The ? button is unchanged on every other screen. No database change.

## No help button over Add on Settings > Statuses (30 Dec 2026)
btb_app 16.25.1, btb_help.js 1.2.2, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Remove help from add status screen as it is right in top of button". The ? button is hidden while Settings > Statuses is open, and comes back when it's closed. Help there is More > Help.
- On a phone with large text, Add ran off the right edge of that screen. It now fits.
- The ? button is unchanged on every other screen. No database change.

## A cancelled booking's deposit can go to their next game (30 Dec 2026) — on main on Keren's "Put deposits live"
btb_deposits.js 1.0.0 (new), btb_app 16.25.0, btb_calendar_new 1.2.2, booking_widget 1.8.20, clients 1.5.46, clients_mobile 1.3.39, client_profile 1.1.14, reports 1.3.0, btb_booking_details.js 1.1.0, activity_log 1.0.7, sql/2026-12-29_kept_deposits.sql (+ undo; run before the pages go up), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "if I mark a booking as canceled, I can choose to get deposit automatically transferred to a new game as long as it is booked by a certain date".
- Keren: "How do I mark that I am keeping deposit and they have lost it".
- The Cancel box asks what happens to a paid deposit: decide later (already picked), move it to their next game if they book by a date, move it now to a game they already have, or BtB keeps it (they've lost it).
- BtB keeps it is marked on the booking and the client with who and when, and can be changed later or set on bookings already cancelled. The customer's email only says so if that's ticked.
- It goes on by itself when they book, online or by staff. It keeps the day it was paid and the bank reference, and is only ever counted once.
- Clients, the client's profile and the booking box in Reports show it, with buttons to change the date, put it on a booking or mark it kept by BtB. Reports › No-Shows & Cancelled lists the ones waiting, kept and not decided yet.
- Database: one new table (kept_deposits), one trigger on bookings, 8 functions; invoice_collected and past_open_client_ids updated. Live in the database (30 Dec). Nothing removed.

## No help button over Save receipt (29 Dec 2026)
receipt_capture 1.3.4, btb_help.js 1.2.1, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Yes probably don't need the help button there either". The ? button is off Receipts, like POS. Help there is More > Help, which opens at the Receipts part of the guide.
- Nothing else on Receipts changed. No database change.

## Smaller room circles, with Opening and Close of Day (29 Dec 2026)
task_hub 2.29.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: the circles were too big for a small phone, Opening and Close of Day should be with the rooms as they need doing once a day, and more games are coming.
- Room circles are smaller, three to a row on a phone, so eight rooms fit on a small phone's screen.
- Opening and Close of Day sit at the top of the rooms panel (phone Rooms page, computer Today page). Opening goes once it's done. Close of Day stays, with who did it and when. On a computer they no longer show a second time in Today's jobs; on a phone they are in both.
- Start a checklist opens with its groups closed; searching opens whatever matches. Set-up looks the same as Reset and Shut down (it was filled in, and looked already chosen).
- Nothing removed. No database change.

## Today's line at the top of the website (29 Dec 2026) — on main on Keren's "Put it live"
btb_open_today.js 1.0.0 (new), btb_today_line.js 1.0.0 (new), btb_app 16.24.0, booking_widget 1.8.19, staff_portal 2.19.0, live-site/assets/routes-WawdxrL4.js, live-site/README.txt, sql/2026-12-29_store_hours_line.sql (+ undo), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "could we say at top that we are open today and the hours", "I love that it can update itself daily too", "Choice 1. Option B with a small date in bottom RH corner", "Tick box only".
- A teal box under the "home of curious minds" line, with today's online booking times, the store hours and a small date. It works itself out each day.
- Settings > Website wording > Today's line: on or off, the words, own words for one day, and store hours by hand for any of the next 7 days. It starts off.
- Every shift has a tick, "Store open when no games are on", already ticked.
- Saving Website wording now changes only the website words and Today's line, on top of the settings as they are at that moment.
- Database: one new column (assigned_shifts.store_open) and one new function (public_store_hours). Live in the database (29 Dec). In a shared game, each person is only away from the store for their own part. Nothing removed.

## Two email addresses for one client (29 Dec 2026)
btb_app 16.23.1, clients 1.5.45, clients_mobile 1.3.38, client_profile 1.1.13, invoices 1.8.11, reports 1.2.1, btb_calendar_new 1.2.1, btb_email_check.js 1.1.0, btb_email_box.js 1.2.0, btb_duplicates.js 1.1.0, edge function btb-inbound-email v14, sql/2026-12-29_second_email.sql (run before the pages go up), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "I maybe need to have a couple of email addresses for people. Because there's a few clients like that." A customer booked with one address and wrote from another, and the app made an "Unknown" client.
- Second email box on the client's Profile and in New client. Emails, website bookings and staff bookings from either address land on the same client. Search finds either.
- The Email box asks which address to send to, and Reply goes back to the one they wrote from. Emails the app sends by itself go to the first one.
- A merge keeps both addresses. Before, one went in the notes.
- Someone new who writes in is added with the name on their email, not "Unknown", when there is one. Two clients with the same address no longer make a third.
- Nothing removed. The old pages keep working with the new database.

## Front desk shows bookings with no internet (29 Dec 2026) — on main on Keren's "Put it live"
front_desk 1.18.0, btb_fd_offline.js 1.0.0 (new), front_desk_sw.js 1.0.0 (new), btb_nav.js 1.2.1, help.html, manuals/staff-guide.md, manuals/technical-guide.md. No database change.
- Keren said yes to the front desk screen keeping its own copy of the next 7 days, to show staff when it can't connect.
- The screen opens and shows today and the next 7 days with no internet, no website or no database, also after a restart. A yellow bar says when they were saved.
- Buttons that need the internet say so and save nothing. Signing out with no connection asks first.
- Only the front desk login keeps a copy. No surnames, phone numbers, emails or addresses are saved. Signing out clears it.
- Fixed: the front desk signed itself out if the database answered with an outage page.
- Nothing removed.

## POS smaller on a phone, and no help button over Pay (29 Dec 2026)
pos 1.14.0, btb_help.js 1.2.0, btb_nav.js 1.2.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "The help button probably doesn't need to be on POS and it is over pay button. I think things could also be a little smaller in general".
- The ? button is off POS. Help on POS is More > Help, which opens at the POS part of the guide. Every other page keeps its ? button.
- Phones only (600px wide or less): smaller words, boxes and buttons on POS home, the sell screen, This sale and the pay screens. "← Home", the search hint and the voucher Apply button are no longer cut off when the phone uses bigger text.
- Every screen size: in a long list, a product with a long name gets a taller tile, so its price stays inside it.
- Apart from that, computers, tablets and the front desk screen look the same. No database change.

## Staff guide: closed days, backup booking form, where the PIN is asked (29 Dec 2026) — on main on Keren's yes
manuals/staff-guide.md, manuals/technical-guide.md, help.html (no page or database changed)
- Keren said yes (29 Dec, on a call) to adding the 3 missing points from the 23 Dec overnight check: how to add a closed day in Booking Config, what the booking page's backup request form does when the app is down and where it goes, and one full list of where the staff PIN is asked for.
- Also (Keren, on the same call): "If the app won't load" in Getting started: try the backup copy at btb-app.pages.dev/test/ first, then paper with name and number and Keren calls back. Technical guide: the Cloudflare Pages backup copy.

## To-do jobs easy to see, tick and add (29 Dec 2026)
btb_app 16.23.0, front_desk 1.17.0, task_hub 2.28.0, staff_portal 2.18.0, btb_todo_jobs.js 1.0.0 (new), help.html, manuals/staff-guide.md, manuals/technical-guide.md. No database change.
- Keren: "make sure that any todo jobs are easily accessable from the app and front desk for Dean, Sean and James", and "I need to be able to put a job easily, quickly onto Task Hub. And get the boys to see it and do it."
- Staff logins: a Jobs to do box at the top of the calendar (both looks) to tick or claim, a red number on Tasks, and the jobs at the top of Task Hub on a phone. Owners' calendars are unchanged.
- Front desk: To-do jobs list on the main screen with I'm doing it and Done. Jobs with no date show; before they were only counted as "not due yet". The POS buttons are a little shorter on low screens while there are jobs.
- Task Hub: Add a job box with day buttons, who it's for, and Add for staff / Add for owners only in place of the Owners only tick box, which started ticked. Giving a job to someone who isn't an owner turns Owners only off, because they could never see it.
- To-dos given to you count in Given to you. Ticking at the front desk checks the job is still open first.
- Nothing removed.

## Shared games, training by part, and booking online with a shared game master (29 Dec 2026)
btb_app 16.22.0, btb_calendar_new 1.2.0, staff_portal 2.17.0, front_desk 1.16.0, control_room 36, booking_widget 1.8.18, btb_gm_parts.js 1.0.0 (new), sql/2026-12-29_shared_games.sql (run before the pages go up), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: two game masters each doing part of a game. With two or more ticked, choose who does the welcome, the room and the debrief, and who takes over the room and when. Calendar (both looks) shows three boxes, her pick (option B); front desk, Control Room, Today's bookings and the roster say it in words.
- The roster and owners' own shifts count each person only for their own part.
- Training: Can do alone (Welcome, Room, Debrief) on every escape room, with who set it and when.
- Online booking: a time opens when someone rostered on can run the room and an owner is there with another room and can do the welcome.
- Nothing removed. A game with no parts chosen works as before.

## Who Owes Money (29 Dec 2026)
reports 1.2.0, btb_booking_details.js 1.0.1, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren chose Option A: Outstanding Balances and Who to Chase are one report, Who Owes Money, with everyone who owes in groups. Upcoming games with a deposit paid were on neither before.
- Keren: "on the who to chase, can i have a tickbox to say no deposit expected, full amount on day". Ticked bookings move to their own group and the front desk stops counting them as a deposit owed. A staff comment says who ticked it. Untick to undo. Games with an invoice have it too.
- Invoiced games show the invoice's amount and number (the deposit before, which was misleading).
- A blank deposit shows the usual one, the same as the front desk (it said the full price before).
- Moved, not removed: how many bookings are paid in full for the dates picked is on Revenue Overview, beside Collected.

## Clearer reports (29 Dec 2026)
reports 1.1.0, btb_booking_details.js 1.0.0 (new), btb_app 16.21.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren's list: say deposit paid instead of confirmed, Paid when it's all paid, who hasn't paid and when they booked, no Stripe, less space between columns, products grouped like POS, corporate, tap a booking for everything about it, occasions without "no occasion", no-shows apart from cancelled, why it was cancelled.
- Every report uses the same money words, with Price, Paid and Owing side by side. "Confirmed" only ever meant the booking was definite.
- New Who to Chase: upcoming games and vouchers with nothing paid, split into Chase now, Just booked and Invoice sent.
- "Stripe" shows as "Card in person", which is what customers picked on the booking page.
- Date buttons: a slow load could finish after the next press and show the wrong dates. Only the newest press counts now, and the page says which dates it's showing.
- Reports refresh by themselves, so a payment taken in POS shows without a reload.
- Products Sold: grouped by kind, closed to start with, with bookings and vouchers in, so it adds up to Revenue Overview.
- Calendar: Cancel booking has an optional Why? box.
- Outstanding Balances' Deposit column is now a badge beside the amount collected, and Payment Methods' booking number column is now the game date (tap the row to open the booking). Nothing else removed. No database change.

## More than one answer can raise an issue (29 Dec 2026)
task_hub 2.26.0, btb_checklist_file.js 1.1.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren's upload was refused because a step had two answers under Raise an issue ("Reprint clue, something else"). Now a dropdown can raise an issue on any number of its answers: commas between them in Excel, a tick for each in the checklist editor.
- Lists saved with one answer work as before.
- Skip questions & confirm done asks only the maintenance questions (where Yes raises an issue). Before, it asked every step that could raise an issue. An answer already given that raises an issue still shows there, and is still reported.
- Nothing removed. No database change.

## Skip questions takes who did it from your login (29 Dec 2026)
task_hub 2.25.0, btb_app 16.20.2
- Skip questions & confirm done says 'Done by <your name>' from your login, with a box to write a name if someone else did it. The front desk's shared login has no one person behind it, so it must write a name.
- A written name shows wherever the app shows who finished a list: Task Hub's rooms, Done today, History, the record and the History download, and the calendar's ✓ tags.
- 'Who did these?' (taken as done) still picks from the staff list. Nothing removed. No database change.

## Upload from Excel: no more false "didn't go in" (29 Dec 2026)
task_hub 2.24.1, btb_checklist_file.js 1.0.1
- Keren's first upload said "Saved, but 1 change didn't go in", but everything had been saved. A step moved up past one that was switched off was counted as still to do.
- Switched-off steps no longer count towards the order, so the message shows only if something really wasn't saved. Uploading the same file again now finds nothing left.
- Nothing removed. No database change. No checklist is changed by this.

## Checklists in Excel (29 Dec 2026)
task_hub 2.24.0, btb_checklist_file.js 1.0.0 (new), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "can you give me a spreadsheet download of all checklists so I can edit in that format and reupload?", "Is this able to be part of the app as well?"
- Task Hub > Checklists: Download to Excel (every checklist in one file, a tab for each room) and Upload from Excel. The upload shows what will be added, changed, moved and switched off, and saves only after Save these changes.
- An item missing from the file is asked about and stays as it is unless ticked. Items are switched off, never deleted. A change made in the app after the download is kept, or shown if the file changes the same thing.
- Same people as the Checklists page (admins, managers, and logins ticked to edit checklists). Import from Excel inside one checklist is unchanged. Nothing removed. No database change.

## The Cube: one person can play, for the price of two (29 Dec 2026)
btb-booking-confirmation 1.12.1, booking_widget 1.8.17, booking_widget_classic 1.7.85, sql/2026-12-29_cube_one_person_faqs.sql
- Keren: one person can play The Cube, for $100. The confirmation email, the booking policy and two website answers now say so.
- Nothing removed. Prices are unchanged.

## Roster: no more double shifts (29 Dec 2026)
staff_portal 2.16.1, sql/2026-12-29_owner_shifts_fit.sql, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Create shift, and giving an open shift to someone, no longer put a second shift on top of one that person already has. The app says which shift to change instead.
- An owner's shift made from their bookings is fitted around a shift typed for the same time, instead of both staying.
- A game the typed shift covers no longer adds a small extra shift for the reset time (it used to add 8:00 to 8:15 PM after a 4 to 8 PM shift with a 6:30 Cube).
- Nothing removed. Database change: yes, with an undo file.

## The Cube's smallest charge is for 2 players (29 Dec 2026)
btb-booking-confirmation 1.12.0, booking_widget 1.8.16, booking_widget_classic 1.7.84, sql/2026-12-29_cube_words_faqs.sql
- Keren: the app's price for The Cube is right ($100 for two, $120 for three), so the words change.
- Confirmation email for The Cube: "down to a minimum of 2 players for The Cube". Worked out from the game's own prices; every other game still says 3 players for one room.
- Booking policy on the booking page, and two website answers, say the same.
- Nothing removed. Prices are unchanged.

## New look reaches phones (29 Dec 2026)
btb_app 16.20.1
- btb_app.html now asks for btb_calendar_new.js and btb_calendar_new.css with ?v=1.1.5 (it still said 1.1.4), so phones that had the old new-look file load the new one, with Rooms today's 'Free after 12pm'. Nothing else changed.

## Reset and set-up taken as done once the game starts, Skip questions & confirm done (29 Dec 2026)
task_hub 2.23.0, btb_app 16.20.0, front_desk 1.15.0
- Keren's rules (29 Dec): a reset or set-up not ticked when the room's next game starts (timer started, or start time passed) is taken as done, because the game couldn't start without it. Task Hub lists it under 'Who did these?' to record who did it and answer the maintenance question.
- A shut down is never taken as done, and an earlier day's one now stays open until it's ticked (it used to be closed as skipped). No shut down between back-to-back games (next game within 30 minutes), as before.
- Every room checklist (set-up, reset, shut down) has 'Skip questions & confirm done': who did it, the maintenance question and a note.
- Calendar and front desk: a game that has started no longer shows Not reset or Not set up.
- Quick reset, Full checklist, Stop here and Carry on are all kept. Nothing removed. No database change.

## Rooms today says when a room is free (29 Dec 2026)
btb_calendar_new.js 1.1.5
- New calendar look, Rooms today: a room that needs a reset with a game booked before there's time for another game now reads 'Free after 12pm' (that game's end plus its reset), with 'Reset by 10:30am' under it. Before, it said 'Free after reset' when there were hours to go before the game, because it counted from now even before opening. The day starts at the opening time, or at the day's first booked game if that's earlier.
- Staff and technical guides and Help updated. Nothing removed. No database change.

## Roster: tap a shift to change it (28 Dec 2026)
staff_portal 2.16.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Can I click on the shift to edit it", "Add tap to edit".
- On the Shift list, tap a shift or its new Edit button to change who, the day, times or notes, or to unassign or delete it. It is the Week plan's editor, opened over the list. Unassign, Assign, Add slot, Delete series and the bin on the cards work as before.
- Shifts for several people: the time or Edit changes everyone; a name changes only that person. People whose times differ show as separate cards.
- Someone on such a shift who has been asked and hasn't answered now shows as "Asked", not as an empty spot. The shift can't be moved until that is sorted out.
- An offered shift opens its offer. A shift added from an owner's game bookings says that a change makes it stop following the booking.
- Fixed in the editor, for the Week plan too: a time not on the quarter hour, or a person who is no longer active, stays as it is; saving with no change sends nothing; someone who claimed the shift a moment ago keeps it.
- Nothing removed. No database change.

## Roster: tap a day to add a shift (28 Dec 2026)
staff_portal 2.15.3, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "In staff portal, rosters, can we click on day header to create a shift".
- On the Shift list, every day header is a button with a plus sign, closed days and days with no shifts too. It opens Create shift with that date filled in. Anything already typed in the form stays.
- A Back button next to Create shift goes to that day in the list, before or after saving.
- Works with the keyboard (Tab, then Enter or Space). Same people can use it as before. Nothing removed.

## The Cube's start times slide to fit (28 Dec 2026)
btb_slide_times.js 1.0.0 (new), booking_widget 1.8.15, btb_app 16.19.0, btb_calendar_new.js 1.1.4, front_desk 1.14.5, deploy.sh, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Can't reset in 15. Need to have flexible start times possibly", then "Option A".
- The Cube keeps the usual start times. When another Cube booking is in the way, the time beside it moves just enough to leave the 30 minute reset: with a 6:30 PM game, 5:00 becomes 4:45 and 8:00 becomes 8:15. Never more than 45 minutes, and it goes back by itself if the booking is cancelled or moved.
- A moved time still needs a free game master, and 8 PM or later on weekdays is still a request.
- The same times show on the booking page, Check booking slots, New booking, Reschedule and Quick book. Staff can still type any time.
- Settings > Games: each game has a "Start times slide to fit" tick. Only The Cube is ticked.
- Other games' times are the same as before. No database change. Nothing removed.

## Website prices say "From" (28 Dec 2026)
live-site/assets/index-UCO9uSpO.js, live-site/README.txt, site_rooms 1.0.9, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "website needs to say prices FROM 35 per person".
- Room cards on the website say "From $35 per person" (was "$35 pp"), and The Cube "From $37 per person". The room's details start with "From" too, and keep the prices for smaller groups. A price for one person says "1 player" (was "1 players").
- Still worked out from the game's settings, so it follows a price change.
- Website rooms in the app shows the same words.
- VR prices are the same as before. The same change is needed in the website source before the next rebuild.
- Nothing removed.

## Spaces in email addresses (28 Dec 2026)
btb_email_check.js 1.0.0 (new), booking_widget 1.8.14, booking_widget_classic 1.7.83, gift_voucher_request 1.1.16, game_wishlist_form 1.1.3, invoice_request 1.1.4, waiver 1.0.11, btb_app 16.18.2, btb_email_box.js 1.1.0, clients 1.5.44, clients_mobile 1.3.37, client_profile 1.1.12, pos 1.13.4, invoices 1.8.10, staff_portal 2.15.2, edge functions btb-admin v36 and btb-public v10, sql/2026-12-28_clean_email_addresses.sql (and _undo), deploy.sh, .cpanel.yml, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "it hasn't sent as she typed her address with a space in it ... give me a way to cope with this in the future".
- Spaces and hidden characters come out of email addresses by themselves: on the website forms, in the app, when an email is sent, and in the database. It never guesses at a different address.
- Customers are asked to check an address that still looks wrong.
- The client's page, the Clients list, the email box and the confirmation email show an address that looks wrong, with a box to correct it.
- When an email doesn't send, the app says why, keeps the message, and sends again once the address is corrected.
- Vouchers: a failed voucher email can be sent again from the same place. A design email that failed is no longer marked as sent. Invoices: a failed email no longer says "Not saved" when the invoice was saved.
- Nothing removed.

## Confirmation email for hired-out games (28 Dec 2026)
edge function btb-booking-confirmation v1.11.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Fix the hire email".
- The email for a hired-out game told the customer to come to BtB and arrive 5 minutes early. It now shows the venue, how the game gets there and back (with times), who runs it, and the note about the time. Details the booking doesn't have are left out.
- The calendar invite for a hire is at the venue, not BtB. A hire with no agreed time says "To be confirmed" and is an all-day entry.
- Hire packages: the same lines, and no more "charge for at least 4 players per room". A group with games at BtB and hired out gets a part and a calendar invite for each.
- Emails for games played at BtB are the same as before.

## Play times customers see, hired-out games, and Website rooms (28 Dec 2026)
btb_app 16.18.1, booking_widget 1.8.13, booking_widget_classic 1.7.82, site_rooms 1.0.8, site_faqs 1.0.10, edge function btb-booking-confirmation v1.10.0, sql/2026-12-28_hire_notes_and_cube_hire_price.sql, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "I would like the booking page to say 60-75 as 4 players will be closer to 60 and 2 closer to 75".
- The booking page shows a game's play time range when it has one (The Cube: 60–75 min). Times, clashes and the calendar still use the Duration (75).
- The Cube's confirmation email says 60–75 minutes of gameplay instead of up to an hour. Other games' emails are the same as before.
- Settings > Games: Play time is next to Duration on every game. It used to show only on games that can be hired out.
- Hired-out games can have a note about the time ("Allow a bit longer, as it depends on when you use your clues."). It shows on the New booking and Package forms and in the hire's confirmation email.
- A game's hire price can follow its own price for a number of players. Set for The Cube: 4 players. Staff can clear or type over the price on each booking (before, clearing the box filled it in again).
- Website rooms: every room's photo shows, each room says Tap to change, See on website opens the real website, and the Fact box says which facts come from the game's settings.
- Website photos and Website wording find the website's own pictures and words again. They were looking in a folder the live app doesn't have.
- Nothing removed.

## Two people can have the same PIN (27 Dec 2026)
staff_portal 2.15.1, sql/2026-12-27_staff_pins_may_match.sql (and _undo), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "okay keep name and let it have same pin as someone else".
- Setting a PIN no longer says it is taken. You still pick your name first, then type your own PIN.
- Nothing removed: staff still set and change their own PIN.

## Logging out ends the login (27 Dec 2026)
btb_nav.js 1.1.0 (every staff page), app.htaccess, book.htaccess, deploy.sh, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren picked 2A.
- Log out now ends that login for good, not only on the device. Other phones and computers stay signed in. It looks the same.
- The server also sends browsers a few standard safety settings with each page. The booking page still works inside the website.
- Nothing removed.

## Casual game masters add new customers, and owners can merge (27 Dec 2026)
btb_app 16.18.0, clients 1.5.43, clients_mobile 1.3.36, btb_duplicates.js 1.0.0 (new), btb_calendar_new.js 1.1.3, sql/2026-12-27_casual_bookings_and_merge.sql (and _undo), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "They can add all the details and it won't check for duplicates until an owner opens app and gets notification to merge".
- A casual game master's booking gets a new customer, with the details they typed.
- Owners see a note at the top of the BtB App and Clients when someone may be in twice. Check shows both records, with Same person: merge, Not the same person, and Skip.
- A merge keeps everything from both, and can be undone for 30 days.
- Nothing removed.

## Staff PINs lock for longer (27 Dec 2026)
sql/2026-12-27_staff_pin_lockout.sql (and _undo), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Fix the pin issue".
- 5 wrong tries still lock a PIN for 5 minutes. The 3rd lock within a day, and any after it, lasts an hour, and the owners get a Task Hub to-do.
- An owner setting a new PIN for that person unlocks it straight away.
- This is in the database and is already live. No page changed. Nothing removed.

## No more page of plain boxes while the calendar opens (27 Dec 2026)
btb_app 16.17.1, btb_calendar_new.js 1.1.2, help.html, manuals/technical-guide.md
- Keren: "When it was slow, it did seem to show a page of boxes. do you know what that was and why?"
- The new calendar look was put on the screen before its styles had arrived, so on a slow connection it showed for a moment as plain boxes. Its styles are now fetched early, and "Opening your calendar" stays up until they are in.
- If the styles can't be loaded, or take over 5 seconds, the calendar shows anyway.
- Nothing removed.

## The calendar opens faster (27 Dec 2026)
btb_app 16.17.0, help.html, manuals/technical-guide.md
- Keren: "check speed when opening app. Calendar view especially needs to open super fast", then "Add it now".
- Bookings are asked for as soon as the page starts to load, not after all of it has loaded. If the login needs renewing, that starts straight away too.
- Bookings, meetings, group requests and invoices are asked for at the same time. Before, half of them waited for the bookings.
- The calendar shows as soon as those are in. Room tags (reset, set up, shut down) and Played before fill in just after, and wait if someone is typing.
- Changing month is quicker in the same way.
- "Opening your calendar" shows while it opens, instead of a blank page.
- Same information, same screens. Nothing removed. No database change.

## Booking page: date and time no longer overlap with bigger text (27 Dec 2026)
booking_widget 1.8.12
- Keren's phone (bigger text size) showed the ticket's date and time running into each other ("Sun 27 Dec" over "1:30 PM"). She said "Put it live".
- The date, time and cost now wrap onto a second line inside their own box instead of spilling over. Nothing removed.

## Booking page tries again by itself before showing a message (26 Dec 2026)
booking_widget 1.8.11, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "make booking page try again before telling users".
- If a visitor's connection drops while the booking page is loading, the page tries again by itself, up to 4 times. Only if every try fails do they see the Try again message or the backup request form, which are the same as before.
- While it is trying, times say "Checking which times are free" and then appear by themselves. No time is shown as free before the bookings have loaded.
- Tapping a game type before the games have loaded shows "One moment, still loading" and then opens it. A "Book this room" link opens its game without waiting for the times.
- Only loading is tried again. A booking, request or message is still sent once only.
- Settings › Errors only gets an entry when every try failed. If trying again worked, nothing is logged.
- Nothing removed.

## Wishlist form saves again, and safer display of customer text (26 Dec 2026)
pos 1.13.3, reports 1.0.30, btb_app 16.16.1, sql/2026-12-26_wishlist_form_saves_again.sql, help.html, manuals/technical-guide.md
- Keren: "Yes, put both live".
- Game wishlist form: requests save again and show on the customer's page. This part is in the database and is already live.
- POS, Reports and the old calendar's Schedule list: safer display of customer text. They look and work the same.
- Nothing removed.

## Email on a booking sends from the app (26 Dec 2026)
btb_email_box.js 1.0.0 (new), btb_app 16.16.0, btb_calendar_new.js 1.1.1, clients 1.5.42, clients_mobile 1.3.35, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "3dot menu and email on customer booking tries to open outlook but it needs to use the email in the profile via resend."
- Email in a booking's 3-dot menu, in both looks, and on a group request in both looks, opens the same email box as the customer's page: paragraphs, templates, booking and voucher details. It starts with the subject "Your booking at Beyond the Box" and "Hi" with their first name, as before.
- Keren: "Also check for other things like this". Every staff page was checked. Pressing the email address at the top of a customer's page (Clients and Client Inbox) now opens the Email box on that page. No staff page opens the device's mail program any more.
- Still opens the phone's own messages, because the app can't send texts: Text on a booking (new look) and Text invoice form.
- Nothing is sent until Send email is pressed. The email goes out from enquiries@mail.btbescaperooms.co.nz and is saved on the customer's page.
- Only logins that can already email from a customer's page can use it. Others see "Your login can't email customers. Please ask Keren or Joolz."
- Closing a started email asks before it is lost.
- No database or server change.

## Changing players keeps the booked price (26 Dec 2026)
pos 1.13.2, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Players − / + moved the total by today's price list, so a booking made at an older price came out wrong (The Cube booked for 4 at $35 went to $112 for 3). Keren picked Option A: the list price when the new group size has its own price, otherwise the booked price per person.
- Works the same on the Bookings screen and on a booking in This sale, going up or down. Add-ons, vouchers and money off stay on. Going back to the first number gives the first price.
- Also fixed: with a voucher for 4 and only 3 players, pressing − then + left $35 owing. Two quick taps could take a player's price off twice.
- Nothing removed. No database change.

## Booked price on each game's line (26 Dec 2026)
pos 1.13.1, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "Yes, fix the prices". A package booked at The Cube's old price showed today's price on its line ($148) while the total was right ($140 for that game).
- One booking, a package and every emailed receipt now show the price each game was booked at, worked out from the saved total, so the lines add up to the total. The Invoices page already did this.
- Also fixed: a hired-out booking's lines didn't add up once it had an add-on, a voucher or money off.
- Only what is shown changed. Saved totals, payments and the price list are as they were. No database change.

## Take money off a whole package (26 Dec 2026)
pos 1.13.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren couldn't find money off on a package's screen: "yes add money off to package, we might generally want to take money off. I know that if I want to take a person off I go into the game itself."
- A package's screen has a red Take money off (whole package). Same rules as one booking: a reason, never more than the total, your name and PIN, and a warning if the customer has now paid too much. The big Back is at the bottom, and it asks before you leave with it half typed.
- It shows as one line on the package and on the receipt, with who gave it. × puts all of it back.
- It comes off the game owing the most first. Tapping a game's name still opens it by itself for players, waiver, voucher, or money off that game only.
- Nothing removed. No database change.

## Asks before you leave without saving, on every staff page (26 Dec 2026)
btb_unsaved.js 1.0.0 (new), btb_app 16.15.0, staff_portal 2.15.0, task_hub 2.22.0, pos 1.12.2, front_desk 1.14.4, clients 1.5.41, clients_mobile 1.3.34, client_profile 1.1.11, invoices 1.8.9, receipt_capture 1.3.3, site_rooms 1.0.7, site_faqs 1.0.9, site_reviews 1.0.9, smart_devices 1.0.4, control_room, btb_app.css, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "check all pages where i change things and do warning for leaving page without saving".
- If something has been typed or changed and not saved, leaving (a menu, a tab, Back, X, a link, log out) asks: Save, Don't save, or Stay on this page. Forms that send, book or take money ask Stay and finish, or Leave without saving, so nothing is sent by accident. Closing or reloading shows the browser's own warning. Buttons that say Cancel don't ask.
- One shared file does it for every page. It replaces the one made for Booking Config in 16.14.0, and the separate checks on Room pages and Receipts.
- Settings > Initial Setup > Games: each live escape game has "On the booking page, customers can: Pick a time and book online, or Only ask about it". The Cube starts as Only ask about it, as before.
- Settings > Initial Setup > Pricing Presets: each price list shows its rows from the smallest group to the biggest, with a "What they pay" line for each group size. The saved order, and so every price, is unchanged. Save now says so if a price list didn't save.
- No database change.

## My week: Copy to next week (26 Dec 2026)
staff_portal 2.14.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren asked for the week of 4 January to be copied into the week after, then said yes to a button for it.
- Staff Portal > My week has Copy to next week. It lists each day that will change, with what is there now, and copies nothing until you press Copy. Then it shows the week it went into, with Undo.
- It copies free times only, for the person being shown. Shifts, games and calendar items are not touched, and days that already match are left alone. Everyone has the button for their own week; owners for anyone's.
- No database change.

## Booking config: Save at the top, and no leaving with changes not saved (26 Dec 2026)
btb_app 16.14.0, btb_app.css, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren took Fri 1 Jan off the closed days but it never saved, because Save config was at the bottom: "save needs to be further up - and doesn't let you leave page until you save or say don't save".
- Settings > Booking Config has a Save button at the top that stays in view. It turns teal, with a yellow "Not saved yet" line, as soon as anything changes. The Save config button at the bottom is still there.
- Leaving with changes (Back, Calendar, the bottom bar, a link, log out) asks: Save, Don't save, or Stay on this page. Closing or reloading the browser shows the browser's own warning. Don't save puts everything back, so a later save elsewhere can't send it by accident.
- Fixed: the opening hours list ran off the side of the screen from the second open day on.
- No database change.

## New look: smaller, and how it was paid (26 Dec 2026)
btb_calendar_new.js 1.1.0, btb_calendar_new.css, btb_app 16.13.1, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren on her phone: "I think it is all too big. I love big and clear but it is too big." Her phone enlarges words by about a quarter, so the new look came out bigger than it was drawn. That is now measured and taken off, and everything is a tenth smaller on ordinary phones.
- My view has Size: Small, Medium or Big, kept per login on the device. Medium is where everyone starts.
- Keren: "When I click on green flag inLisa it should say paid by voucher". Pressing the green $ now says how a booking was paid (voucher, cash, Eftpos, bank transfer, Stripe), and each part when it was paid more than one way. The 3 dots show the price before the voucher.
- A week across two months shows both ("Dec - Jan"). Two-line tickets are shorter.
- The gaps in the lines around the room boxes stay: "I think I like those gaps - makes it friendlier".
- No database change.

## New calendar look, with a switch back (26 Dec 2026)
btb_calendar_new.js 1.0.0 (new), btb_calendar_new.css (new), btb_app 16.13.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren mixed looks D to G into a mockup, tweaked it all day, then said "I want to make this page live so that I can work it on real data. I presume we can come back to look i have now if needed".
- A "New look" button beside Calendar and Schedule opens it. "Old look" is in the new look's profile menu and in More. Each person chooses, on each device. Nobody is moved over: with nothing chosen it's the old look.
- The old calendar's code is not changed and nothing is removed. Both looks read the same bookings and save through the same functions, so they always agree. The booking, package and meeting forms are the same ones.
- New in this look: room boxes with every game still to come, a filter for rooms free at a time, search for pages, bookings and customers, My view (Full or Compact), your own buttons, occasion and experience marks, a red number for new bookings and requests, and "Reset done" or "Set up done" can be sent back as not done.
- Joolz's login starts on Compact with the room boxes closed. Logins that only see their own games get "My rooms" and no free times, because they can't see other people's bookings. The front desk login never sees it.
- No database change. To turn it off for everyone, take the btb_calendar_new.js line out of btb_app.html.

## Code lock on past customers (26 Dec 2026)
btb_past_lock.js 1.0.0 (new), btb_qr.js (new), btb_app 16.12.0, clients 1.5.40, clients_mobile 1.3.33, client_profile 1.1.10, pos 1.12.1, control_room 35, front_desk 1.14.3, reports 1.0.29, invoices 1.8.8, activity_log 1.0.6, btb-admin v35 (edge function), sql/2026-12-26_past_customer_lock.sql, help.html, manuals
- Keren wants to keep every past customer (past games, how good or fun a group is, birthdays, messages) but safely. She picked Option A, the code lock, and said "Build it".
- Past customers (no booking, message or new record in 30 days) are hidden until Keren or Joolz types a code from their authenticator app. One hour, that device only. They open by themselves when they book or get in touch.
- "Played before" with past games and the notes about the group on calendar cards, Control Room and front desk booking details.
- Staff bookings and vouchers find a locked past customer by exact phone or email, so no second client is made.
- The lock is OFF until both owners have a working code and Keren says to switch it on. Nothing deleted, no feature removed.

## Voucher on Ready to pay, big Back (25 Dec 2026)
pos 1.12.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren couldn't find the voucher button after tapping the owing badge: "Should we take stripe off of ready to pay screen and put voucher there? Back and ready to pay seem a bit weird in middle of screen, I was looking top and bottom". She said yes to the change below.
- Ready to pay (one booking, and a package's combined one): Voucher takes Stripe's place in the buttons. It opens the same Use voucher search. Back, or using the voucher, returns to Ready to pay with what is still owing; when nothing is owing the usual Fully paid box shows.
- 'Ready to pay' and 'Use voucher' are teal headings at the top of the panel. Back is a big button fixed at the bottom; the part between scrolls.
- Package: the voucher comes off the whole package's owing, shared over its games (saved by psaBkApplyAdj, as This sale already did), so nothing is lost when it is worth more than one game.
- Fixed on the way: taking a voucher off, or undoing a payment, on a package's screen now shows straight away. Before, the screen didn't change until the package was reopened.
- Stripe is only off that one row of buttons, with Keren's yes. It stays for deposits, Split, the sale screen, product sales and refunds, and old Stripe payments still show. PoLi stays. No database change.

## See password on every sign-in screen (25 Dec 2026)
btb_password.js 1.1.0, front_desk 1.14.2, help.html, manuals/staff-guide.md, manuals/technical-guide.md; every staff page's btb_password.js link moved to ?v=1.1.0 (no other change, BUILD_VERSIONs unchanged)
- Keren: "Can you add see password to login screen". A "See password" / "Hide password" button now sits under the password box on all 17 staff sign-in screens, on the "Choose a new password" screen (one button for both boxes) and on the front desk's "Make the front desk login" box.
- Starts hidden, and hides again on Enter or when another button is pressed. Works by touch and keyboard. The password box isn't moved, so phones and browsers still fill in saved passwords. PIN boxes unchanged. Nothing removed.

## Receipt page: tabs not bubbles (24 Dec 2026, 1.3.2)

- Keren: the New / Receipts / Check bubbles take up too much room. receipt_capture 1.3.2: plain tabs on one line, the one you're on underlined in navy. Nothing removed.

## Receipt page: smaller, category per item (24 Dec 2026, 1.3.1)

- Keren, after trying 1.3.0 on her phone: a bit smaller (Joolz has a smaller phone), top banner far too big, and the category is the For resale / Props / Expense / Other choice, per item.
- receipt_capture 1.3.1: smaller text, boxes and buttons; top bar is one slim line (back, Receipts, version, name). The separate Category step is gone (5 steps now). Each item's category chips are the four built-in ones plus added ones, and + New adds a category for everyone. For resale still feeds the Check tab. Nothing else removed.
- Database: receipt_lines.category added (same file, sql/2026-12-24_receipt_categories.sql). receipts.category left in place, unused.

## Receipt page: Option D, no GST boxes, Category (24 Dec 2026)

- Keren asked: "update the receipt page to option D. Remove gst field as I can see that later. Add ability to add category." She picked Option D, Big and simple, from the staff app new-look mockups, and said yes to the database change.
- receipt_capture 1.3.0: Big and simple look (cream page, navy text, big rounded boxes and buttons). A new receipt is entered one part at a time: photo or PDF, shop and date, total and how paid, category, items, notes. Finished parts fold into one line with Change; an opened receipt shows every part folded, Change then Done. GST boxes taken off the page; GST already saved stays in the database and is still filled in from the last receipt at the same shop. New Category step: pick one, add a new one, or No category; filled from the last receipt at the same shop. Receipts list shows the category and search finds it. Nothing else removed (photo, PDF, date, shop, total, paid with, items and types, Split total evenly, notes, drafts, Void and Restore, Receipts list, Check tab all kept).
- Database (Keren said yes): receipts.category, new table receipt_categories with owners/admins/managers read, add and change, no delete, and the activity log trigger. sql/2026-12-24_receipt_categories.sql.
- manuals: staff guide Receipts section and technical guide; help.html rebuilt.

## GST number on receipts (23 Dec 2026)
pos 1.11.3, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren asked for her receipts to show the GST number. Every emailed POS receipt now shows BtB's GST number (132-864-330), 'Includes GST (15%)' with the amount, and IRD's wording that GST is included. Nothing removed.

## Gift voucher payment reminder email (22 Dec 2026) — on main on Keren's yes (Option A)
clients 1.5.39, clients_mobile 1.3.32, btb_email_blocks.js 1.1.0, sql/2026-12-22_voucher_payment_reminder_template.sql (applied), help.html, manuals
- Keren asked for a friendly voucher payment reminder in the normal email place with dates and amounts filled in. The client page Email box now fills in the client's voucher code, amount, what it is, who it's for, the date asked and the buyer's first name, with a 'Voucher details from' picker. Template added to the database 22 Dec on her pick of Option A.

## Overnight tidy-up and flow fixes (21 Dec 2026)
btb_app 16.11.1, pos 1.11.2, staff_portal 2.13.1, task_hub 2.21.1, front_desk 1.14.1, clients 1.5.38, clients_mobile 1.3.31, client_profile 1.1.9, invoices 1.8.7, receipt_capture 1.2.4, reports 1.0.28, activity_log 1.0.5, site_faqs 1.0.8, site_reviews 1.0.8, site_rooms 1.0.6, smart_devices 1.0.3, shift_offer 1.1.3, control_room 34, booking_widget 1.8.10, booking_widget_classic 1.7.81, waiver 1.0.10, game_wishlist_form 1.1.2, invoice_request 1.1.3, book/gift_voucher_request 1.1.15, btb_update_check.js 1.0.1, deploy.sh, help.html, manuals
- Keren asked for all four overnight options (speed check, security plans, tidy-up, flow fixes). Made on the side branch, for her yes before main.

## Booking page: 10 wrong voucher codes an hour (21 Dec 2026)
btb-public v9 (edge function, deployed), sql/2026-12-21_voucher_check_attempts.sql (applied), edge-functions/btb-public/index.ts (now matches live), help.html, manuals
- Keren picked Option A from the app review: each visitor gets 10 wrong voucher codes an hour, then the page asks them to call. Codes look the same as before.

## Booking page: customer record numbers stay on the server (21 Dec 2026)
sql/2026-12-21_public_client_tokens.sql (applied), help.html, manuals/staff-guide.md, manuals/technical-guide.md (no page changed)
- Keren picked Option B from the app review: the booking pages get a one-time code (30 minutes) instead of the customer's record number; the database swaps it back when the booking is saved and refuses any other number. Website messages end with "🌐 Sent from the website form".

## Fix: POS stopped working (21 Dec 2026)
pos 1.11.1
- From POS 1.10.0 (email rule, 21 Dec early morning) the Personal message lock read the login before the page had set it up ('Cannot access currentUser before initialization'), which stopped the rest of the POS script. It now waits until someone is signed in. Nothing else changed.

## Money records: owners and managers only (21 Dec 2026)
sql/2026-12-21_money_records_lock.sql (applied), pos 1.11.0, front_desk 1.14.0, task_hub 2.21.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren picked Option B from the app review: owners and managers only for prices, marking vouchers paid or changing their value, changing or deleting past sales, and templates; the front desk can mark a voucher paid with a staff PIN; cash-ups saved under the PIN's person by the database.
- Added: giveaway ($0) vouchers stay owners and managers only.

## Receipt and voucher emails: who can send them (21 Dec 2026)
btb-admin v34 (edge function, deployed), pos 1.10.0, btb_staff_pin.js 1.0.1, activity_log 1.0.4, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: "only owners, admin & managers can send email from their own device, with ability to add own wording. Others can send from front desk POS with a pin with no personal wording." Plus: "If front desk can send, I would still want to know who did it."
- Other logins: front desk POS only, staff PIN asked, standard voucher message built by the server; every receipt and voucher email recorded in the Activity log with who sent it.

## Booking page: tries again when staff times don't load (20 Dec 2026, night)
booking_widget 1.8.9, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren's Option B (from the error log check): if the staff times can't be loaded, the page waits a moment and tries once more on its own. Only if that fails too does it show the red "We couldn't check which times are free" banner (Try again + phone number) and log one "Staff data error". Before, one dropped load left no times bookable with nothing on screen to say why. Nothing removed.

## Help for owners only (20 Dec 2026, night)
btb_help.js 1.1.0, btb_nav.js 1.0.1, manuals/help_template.html, help.html, manuals/staff-guide.md, manuals/technical-guide.md; every page's btb_help.js / btb_nav.js link moved to the new ?v= (no other change, BUILD_VERSIONs unchanged)
- Keren: "At the moment can you make the help pages only available to owners".
- The ? button, Task Hub's Help menu link and More › Help show only for owners; help.html shows a lock screen to anyone else (signed out: sign in). Switch back: OWNERS_ONLY = false in btb_help.js.

## Tab bar on every staff page (20 Dec 2026, night)
btb_nav.js 1.0.0 (new), btb_app 16.11.0, manuals/help_template.html, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren picked Option C from the app review ("Do option c for back button. Make it live. If it doesn't work I can go back to option a.").
- One line added before </body> to load btb_nav.js on: btb_app, pos, task_hub, staff_portal, clients, clients_mobile, client_profile, reports, invoices, receipt_capture, control_room, smart_devices, activity_log, site_faqs, site_reviews, site_rooms, front_desk, shift_offer (and help via its template). Those pages' BUILD_VERSION not changed (nothing else in them changed), except btb_app, which now remembers the day you're on.
- Nothing removed: every page's own menus and links still work. Off switch: ON = false in btb_nav.js.

## Settings: Errors and Activity log moved down (20 Dec 2026, night)
btb_app 16.10.1, btb_app.css (?v=16.10.1), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren asked for the Errors and Activity log cards to sit just above About in Settings. They moved from the top row (Staff Portal and Control Room stay there). Same cards, same who-sees-them rules; the new row hides itself when a login sees neither. Nothing removed.
- Error log tidy (database only, no code): 57 of the 65 open errors marked resolved (dropped connections, Google's crawler on the old demo booking page, a Task Hub error already fixed, expected sign-outs). 8 left open: the live booking page's "Staff data error", which leaves no times bookable when one of its loads drops; fix waits on Keren's pick.

## Time picker (20 Dec 2026, night)
btb_timepicker.js 1.0.0 (new), btb_app 16.10.0, staff_portal 2.13.0, front_desk 1.13.0, task_hub 2.20.0, booking_widget 1.8.8, booking_widget_classic 1.7.80, deploy.sh, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren picked Picker 1 from the app review ("You can change the time picker tonight"): big hour and minute boxes, AM / PM, a clock dial for the hour and 00 / 15 / 30 / 45 (other minutes typed).
- Every time and date-and-time box on those pages uses it; values saved exactly as before. "Suggest a time" on a time request uses it instead of typing. Lists (Roster week plan, My week, Ask for a time today) and slot buttons are unchanged. Nothing removed.

## Booking page: owners' free time opens closed weekdays (21 Dec 2026)
booking_widget 1.8.7, sql/2026-12-21_owner_open_closed_weekdays.sql (applied in Supabase), help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren's Option A: when an owner (Keren or Joolz) has My Week free time on a day we're normally closed (Sunday, Monday), the booking page shows that day with the times inside the free time (Monday uses Tuesday's times, Sunday Saturday's). Casuals' free time never opens a closed day; Closed days stay closed. The database refuses an online booking on a closed weekday outside an owner's free time (or a roster shift), and on a Closed day. Nothing removed.

## App review: small safe fixes (20 Dec 2026, night)
btb_app 16.9.1, pos 1.9.65, control_room 33, clients_mobile 1.3.30, deploy.sh, help.html, manuals/technical-guide.md
- Keren asked for a full app review and said to put it on main overnight. Only small fixes went in; every choice waits for her.
- Security: product text (name, category, sub-name, description, notes, picture address, players, ages) is escaped on POS and Settings > Products. Any staff login can edit products, so before this a product name could run code on an owner's screen.
- Wording: cancelling a hire, a meeting or a voucher now says "Press OK to cancel …, or Cancel to keep it".
- Contrast: Control Room's header links, name, Sign out and version are light on the dark bar; Client Inbox's version number is light on navy.
- deploy.sh: /test/.git is blocked from the web (404).

## Task Hub computer view: room circles (20 Dec 2026)
task_hub 2.19.0, help.html, manuals/staff-guide.md, manuals/technical-guide.md
- Keren: she likes the clock-in style room circles, so the computer's Today page shows them too (in place of the room cards). Click a room for all its buttons in a pop-up.

## Task Hub: where the big + shows (20 Dec 2026)
task_hub 2.18.2 (2.18.2: rooms show first names only, e.g. Jorja not Jorja Mayo), help.html, manuals/staff-guide.md
- Keren: no + on Rooms, History, Settings (cash-up opens over the page, so no + there either); on Health & safety the + opens Report incident.

## Task Hub room circles get redder near game time (20 Dec 2026)
task_hub 2.18.0, help.html, manuals/staff-guide.md
- Keren: the ring should be a plain border, not a timer; the circle turns redder as the game gets closer instead (light reds only, writing stays dark).

## Task Hub room circles tidied (20 Dec 2026)
task_hub 2.17.3 (2.17.3: circle says 'Partly reset · Jorja'; the count shows when you tap the room), help.html, manuals/staff-guide.md
- From Keren's marked-up screenshot: no word label on top of the circles; no 'Waiting since' on the circle (still in the room's sheet); 'Gregg / in the Box' line break; who-is-on-it can use two lines; button text not cut off.

## Task Hub room order (20 Dec 2026)
task_hub 2.17.1, help.html, manuals/staff-guide.md
- Keren: "Fix the order". Resets and set-ups needed before a game go by how soon the game is; then resets with no game today; then ready rooms. Before: every set-up came after every reset.

## Task Hub: partly done resets (20 Dec 2026)
task_hub 2.17.0, help.html, manuals
- Keren's Option B: Stop here button in a room reset, set-up or shut down (what's left, who should finish it); ticks are kept. The room shows Partly reset (how many done, who) with Carry on when it was stopped or nobody has ticked for 20 minutes. Carrying on adds a note line. Nothing removed.

## Task Hub rooms in the clock-in look (20 Dec 2026)
task_hub 2.16.0 (2.15.0 + countdown ring and someone's on it, Keren's picks; Reset still asks Quick or Full), help.html, manuals/staff-guide.md
- Keren's room look C: phone Rooms page shows each room as a clock-in style circle on the navy panel, with a button under it (Reset, which asks Quick or Full; Set up; See checklist). Tap the circle for all its buttons. Computer room cards unchanged.

## Task Hub phone layout is now the normal Task Hub (20 Dec 2026)
task_hub 2.14.2, task_hub_try.html (now forwards to task_hub.html), help.html, manuals
- Keren: "make this the normal task hub". Phone: tiles home, colour-square rooms, big + New task with photo. Computer layout unchanged.

## Cash-up with the staff PIN (20 Dec 2026)
front_desk 1.12.0, task_hub 2.13.1, task_hub_try 2.14.1, btb_staff_pin.js 1.0.0 (new), help.html, manuals
- Keren: cash-up is only done on the front desk screen and owners' devices, and needs the staff PIN so we know for sure who did it.
- Cash-up on the front desk screen and in Task Hub: tap your name, type your own staff PIN (checked by the database, check_staff_pin); the cash-up is saved under that person. Before: front desk tapped a name with no PIN; Task Hub saved it under the login.
- Who can open cash-up: owners and logins ticked Cash-up (Front desk). Glenn's login's Cash-up tick removed on Keren's yes; front desk no longer lets every admin login in.
- btb_staff_pin.js: the name + PIN pop-up as one shared file (same look as the POS one).

## Task Hub phone layout, TRY-OUT COPY (20 Dec 2026)
task_hub_try.html 2.14.0 (task_hub.html stays 2.13.0 until Keren says; Keren's Option 1), help.html, manuals/staff-guide.md, manuals/technical-guide.md, sql/2026-12-20_cl_todos_photo.sql
- Keren's Option B: on a phone Task Hub opens on big tiles with counts (Rooms, Today's jobs, To-dos, Issues, Health & safety, Given to you, History, Checklists, Settings, Cash-up). Navy bar with BtB App / Back (the phone's Back button works too) and a menu under your initial with BtB App, Help and Sign out (a phone had no Sign out or Back to BtB App before).
- Keren's room option 2: rooms as colour squares, most urgent first; tap one for the same buttons the room cards have.
- Big + opens New task: a to-do with every option and a photo, or Report a problem, Report incident, Start a checklist.
- To-dos can have a photo: new column cl_todos.photo_path (applied in Supabase 20 Dec on Keren's yes).
- Computer layout unchanged. Nothing removed: Refresh, Start a checklist, Report a problem, Report incident and Cash-up are all still on a phone (Refresh on the tiles screen, the rest under + or as a tile).

## Technical guide: outage alerts and 20 Dec locks (20 Dec 2026)
help.html, manuals/technical-guide.md, manuals/staff-guide.md
- Technical guide: new Monitoring and checks section (UptimeRobot monitors and what a 401 means, Claude's daily website check and monthly security check, what happens if Supabase is down); Control Room PIN and the extra locks added 20 Dec under Roles and security.
- staff-guide.md now holds the new room checklist wording, so rebuilding help.html keeps it.
- Nothing removed.

## Room checklists: set-up, reset and shut down rules (20 Dec 2026)
task_hub 2.13.0, btb_app 16.9.0, control_room 32, front_desk 1.11.0, help.html
- Keren's rules: set-up before each game (can be ticked once the game is on; unchanged). Reset after every game, the last game of the day too; it can be done straight away or left until before the room's next game (the next day's first game too), and the room shows Not reset until then. Shut down (rooms with a shut down checklist, now only Saving Christmas) after a game when the room's next game starts more than 30 minutes after it ends, and always after the last game of the day. Before: shut down only after the last game, in place of its reset.
- Calendar, Control Room and front desk follow the same rule: the next game's tag or warning is about the reset; End game in Control Room asks once who does the shut down and the reset when both are due. The 30 minutes is fixed in the code.
- Nothing removed.

## Unpaid break on long staff shifts (20 Dec 2026)
staff_portal 2.12.6
- Keren's rule and Option A (full app test #63): staff (not contractors, not owners) whose paid time on a shift is over 5 hours get a paid 10-minute break and an unpaid 30-minute break; the database takes the 30 minutes off paid hours by itself (from 20 Dec 2026). My hours › Break shows '10m paid + 30m unpaid' on those rows and a dash on others (was a fixed '30m' on every row). An owner's paid-hours override still wins. sql/2026-12-20_timesheet_unpaid_break.sql (applied).
- Nothing removed.

## Giveaway vouchers (20 Dec 2026)
pos 1.9.64, clients 1.5.37
- Keren's ask: POS > Vouchers > Payment has a third choice, 🎁 Giveaway, for free vouchers (prizes, giveaways). It works straight away, $0 paid, saved with how paid 'giveaway', and shows a 🎁 Giveaway badge in the voucher list and on the customer's page. The 6 Blossom parade vouchers (16 Sep) marked Giveaway too.
- Nothing removed.

## Old /test/ folder: code files blocked (20 Dec 2026)
deploy.sh
- Keren's yes (full app test, finding #43): the /test/.htaccess that deploy.sh writes now blocks code and notes (.ts .md .sh .sql .zip and similar) and the folders edge-functions, sql, android, functions, btb-demo-files and manuals. Old /test/ page links still forward to /app/ and /book/. /test/new-site left alone (the website may use it). /test/ itself stays: it is the server's copy from GitHub.
- Nothing removed.

## Control Room PIN for owners only (20 Dec 2026)
control_room 31
- Keren's answer (full app test, finding #49): the All Timers PIN is for owners only. Control Room now asks the database to check the PIN (check_control_room_pin) instead of loading it into the page, so staff logins can't read it. 5 wrong tries in 15 minutes locks it for that login. Owners and managers can still see and change the PIN. sql/2026-12-20_control_room_pin_owners_only.sql.
- Nothing removed.

## Backup booking form no longer emails the customer (20 Dec 2026)
booking_widget 1.8.6, booking_widget_classic 1.7.79, functions/api/booking-fallback.js v1.1.0
- Keren's Option A (full app test, finding #46): the Cloudflare backup request form only emails the owners now. Before, anyone could post to it with any address and have BtB email that address with their own words copied in.
- The form's thank-you screen now says: "You won't get an email from this form, so we'll call or email you to confirm a time."
- Removed (on Keren's pick): the automatic "we've got your request" email to the customer from the backup form.

## Slot checker week buttons (20 Dec 2026)
booking_widget 1.8.5
- Slot checker (?check=1): 'Previous week' and 'Next week' buttons at the top and bottom, with the dates shown between them. Each step shows the next 7 open days. Refresh stays on the same week (this tab only). Next week stops when there are no more open days to show.
- Nothing removed.

## Slot checker shows straight away, booking page loads faster (20 Dec 2026)
booking_widget 1.8.4
- ?check=1 (Settings > Website > Check booking slots) shows its own 'Slot checker / Working out slots' screen as soon as the page opens, instead of the customer booking page until everything has loaded. If the settings can't load, it steps aside so the error screen and backup request form show as before.
- Faster for everyone: the 11 staff-time requests and the bookings request now start at the same time instead of one after another. Same data, same rules, same handling when one fails. Staff names for the checker are fetched at the start too.
- Nothing removed.

## Closed days on the booking page (20 Dec 2026)
btb_app 16.8.1, booking_widget 1.8.3
- 1.8.3: a tapped Closed day keeps dark text (was too pale).
- Settings > Booking config > Closed days: add a date and a name (e.g. Christmas Day), remove a day, then Save config. Saved in the booking config as closedDates.
- Booking page: a closed day still shows in the date lists, marked 'Closed'; tapping it says "We're closed on Fri 25 Dec (Christmas Day). Please choose another day." 'By game' shows the day with that note instead of times. No time on a closed day can be booked (also not by a locked link, 'Play tonight' or the group request form). The slot checker shows Closed.
- No database change needed (uses the booking config setting). Nothing removed.

## Game checklists open the right list (19 Dec 2026)
btb_app 16.8.0, task_hub 2.12.0, front_desk 1.10.0, control_room 30
- One rule everywhere: before and during a game, its own set-up; after it, its own reset, or its own shut down if it was the room's last game of the day and the room has a 'Room shut down' checklist (only Saving Christmas now). Rooms without a shut-down list get a reset after every game, as before.
- Task Hub: shut down made after the room's last game of the day (no reset for that game); reset after the others. Each game gets its own shut down, so an older unfinished one no longer stops it (was one open per room). A shut down not yet started is closed if a later game is booked in the room that day.
- Calendar: '🌙 Shut down room' only on the room's last game of the day and opens that game's own shut down (was any shut down still open in the room). The next game in the room shows red 'Not shut down' (opens that game's shut down) when the room wasn't shut down after the last game of an earlier day. Checklists with no items show no tags.
- Front desk: 'Not reset' / 'Not shut down' opens the list for the room's game before it today (was the oldest open reset in the room); a finished game shows its own open reset or shut down.
- Control Room: finishing the room's last game asks who's shutting down and opens its shut down; the start warning checks that shut down ('NOT SHUT DOWN').
- New SQL sql/2026-12-19_blank_cube_pirate_checklists.sql: blank set-up and reset checklists for The Cube and Pirate Chest (items to be added in Task Hub > Checklists).
- Nothing removed.

## Text invoice form from a booking's menu (19 Dec 2026)
btb_app 16.7.9
- New 'Text invoice form' in the ⋮ menu of a booking, a package and a hire: opens your messages app to the customer's phone number on file with a short text and their own invoice details link (the same form as in the booking confirmation email; it lists every game in their group). The app sends nothing: you check the text and press send. The text is also copied, so on a computer it can be pasted into a message. Greyed out ('no phone') when there's no number.
- Nothing removed. No database change.

## Invoiced bookings show as invoiced, not owing (19 Dec 2026)
btb_app 16.7.8, front_desk 1.9.4
- Calendar: a booking, package or hire on an invoice that has been sent shows a blue 'Invoiced INV-1175 · due Tue 22 Dec' badge in place of the red '$… owing', so staff know payment isn't due at the door. Part-paid: also '$… still to pay on the invoice'. Past its due date: amber 'Invoice … overdue · was due …'. Paid invoice: green 'Paid on invoice …'. Anything owing that isn't on the invoice still shows red '$… owing · not on the invoice' (tap opens POS, as before). Deposit-only invoices and drafts don't count. Bookings not on an invoice are unchanged.
- Front desk: the game's chip reads '🧾 Invoiced · due …' (amber '🧾 Invoice overdue', green '✓ Paid on invoice') in place of 'Not paid' / 'Deposit paid'; the pop-up's Money line adds 'On invoice INV-… · due …, paid by invoice, so payment isn't due at the door'. Invoiced games no longer count in 'Deposits not paid'. Take payment is still there.
- New SQL sql/2026-12-19_booking_invoices.sql: booking_invoices(from, to) gives any staff login the invoice number, kind, status, due date, total and amount paid for bookings in those dates (no customer details). Until it is run, only owners and managers see the invoiced badges (they can read invoices already); the front desk login keeps seeing 'Not paid'.
- Nothing removed.

## Other pages open faster (19 Dec 2026)
pos 1.9.63, front_desk 1.9.3, task_hub 2.11.6, staff_portal 2.12.5
- The same speed-up as btb_app v16.7.5: look-ups that don't depend on each other are asked for at the same time instead of one after another. Same requests, same data, same screens.
- POS: settings, staff, training, products and invoices in one round (was 3 rounds).
- Front desk: the staff row and the login's role at the same time, and alongside the screen's information; the next working days' games are fetched in the same round (first load: next 21 days, kept to the 3 working days; later refreshes: just those 3 days). The screen still waits for who is signed in before drawing.
- Task Hub: who is signed in, checklists and their items, 'moved to to-dos', today's games, open issues, hazards and to-dos at the same time. Today's jobs are still made only after the checklists and today's games are in. Items are now asked for in one go (the database only returns items of checklists this login can see, the same list as before).
- Staff Portal: settings, training, your staff record, shifts, hours requests and (owners) the logins list start with the role check; your calendar review loads alongside your shifts and timesheets. Everything is put on screen in the same order as before.
- Tested in a simulated browser: same requests and same finished screens as before. Nothing removed. No database change.

## Small icon font, btb_icons v1.0.0 (19 Dec 2026)
btb_app 16.7.7, staff_portal 2.12.4, task_hub 2.11.5, pos 1.9.62, front_desk 1.9.2, clients 1.5.36, clients_mobile 1.3.29, client_profile 1.1.8, invoices 1.8.6, reports 1.0.27, receipt_capture 1.2.3, activity_log 1.0.3, smart_devices 1.0.2, site_faqs 1.0.7, site_reviews 1.0.7, site_rooms 1.0.5
- New btb_icons.css + btb-icons.woff2: only the 176 Tabler icons the app uses (about 23 KB font, 2 KB styles), served from the BtB server, instead of the full Tabler set from jsDelivr (about 49 KB of styles, plus font pieces from a second server). Icons look the same (checked shape by shape against Tabler 3.59.0).
- New btb_icons.js: if a page ever shows an icon that isn't in the small font (for example a new POS category icon typed in Settings), it loads the full Tabler set once, so the icon still shows. Nothing taken away.
- deploy.sh also copies *.woff2 to /app/; app.htaccess sends .woff2 as a font.
- Known blank icons, unchanged (Tabler has no icon by these names): ti-vr (POS VR Casual tile), ti-user-clock (btb_app), ti-check-checks, ti-player-play-filled, ti-player-stop-filled, ti-shield-alert (staff_portal).

## Icon font + server speed-up (19 Dec 2026)
btb_app 16.7.6, staff_portal 2.12.3, task_hub 2.11.4, pos 1.9.61, front_desk 1.9.1, clients 1.5.35, clients_mobile 1.3.28, client_profile 1.1.7, invoices 1.8.5, reports 1.0.26, receipt_capture 1.2.2, activity_log 1.0.2, smart_devices 1.0.1, site_faqs 1.0.6, site_reviews 1.0.6, site_rooms 1.0.4
- The icon font (Tabler Icons) now loads a fixed version, 3.59.0 (the newest today), from its real place in the package (dist/tabler-icons.min.css), instead of "latest", so phones can keep a copy. The icons are the same set.
- New app.htaccess, which deploy.sh copies to public_html/app/.htaccess: pages, styles and scripts are sent compressed (btb_app.html 507 KB becomes about 133 KB) and checked by date, so unchanged files aren't downloaded again; pictures and fonts are kept for a day. deploy.sh only writes it when /app/ has no .htaccess or has its own earlier one.
- Nothing removed. No database change.

## btb_app.html v16.7.5 (19 Dec 2026)
- Faster opening: once signed in, settings, games, shift times, staff, training, bookings and products all load at the same time instead of one after another (about 12 trips to the database in a row before; about 2.8 seconds measured on 18 Dec).
- The logged-out first load (thrown away once the login was checked) now only runs when nobody is signed in on the device.
- Today's room tags (set up, reset, shut down) load in one round instead of five in a row, and the room list is fetched once instead of three times.
- Same information shows as before. Nothing removed. No database change.

## btb_app.html v16.7.4 (18 Dec 2026)
- 'Shut down room' on the calendar opens the room's shut down that is already open (for example from an earlier game nobody ticked) instead of starting a second one. Matches Task Hub, which keeps only one shut down open per room. No database change.

## btb_app.html v16.7.3 (18 Dec 2026)
- Room reset tag on a game that is over: now shows whether the room has been reset AFTER that game, the same as Task Hub's room board. Green '✓ Reset' only when that game's own reset is done, or the room was reset after the game ended; otherwise red 'Not reset' (tap opens the reset checklist). Before, the card kept showing whether the room was reset BEFORE the game, so on 18 Dec the 11:30 Saving Christmas reset, ticked at 5:31 pm while the 5:00 pm game was on, left '✓ Reset' on the 5:00 pm card after that game had finished.
- New '🌙 Shut down room' button on today's cards, for rooms with a Task Hub 'Room shut down' checklist: shows from 15 minutes before the game ends, not when another game in the room starts straight after (Task Hub's rule), and goes once a later game in the room has started. Opens that game's shut-down checklist in Task Hub; shows '✓ Shut down' once it's done.
- Room status reloads when you come back to today's calendar from another tab, and the calendar redraws once a minute when a game ends or the shut-down time is reached (not while you're typing).
- No database change.

## pos.html + btb_voucher_designs.js
- pos v1.9.60, btb_voucher_designs.js v1.0.0 — 2026-12-18 — Attach design & send: ready-made voucher pictures (Christmas, Birthday, Any occasion) drawn with the recipient, game or value, message, from and code, plus your own backgrounds (1200×600 picture, words added for you; voucher_template_guide.png shows where the words go). Own backgrounds need sql/2026-12-18_voucher_backgrounds.sql. A background named Birthday, Christmas or Any occasion replaces that ready-made design.

## pos.html v1.9.59 (17 Dec 2026)
- Gift vouchers: a voucher on a booking that is still to come now says 'Booked for 18 Dec, 3:30 PM' (with 'Put on booking' beside the date it was added) instead of 'used'. Once the game time has passed, or the booking is marked done, it says 'used'. Screen only: the stored voucher and the filter buttons are unchanged.

## btb_app.html v16.7.2 + today-request edge function v1.0.2 (16 Dec 2026)
- Every email the app sends a customer now goes on their Emails list (Clients page):
  - 'Send booking link' (from the calendar) is saved there when the email belongs to one client.
  - The booking-cancelled email saves its wording, not just its subject.
  - Time-for-today requests: 'Sorry, we can't fit you in today' and 'How about another time today?' are saved with their wording.
- Already saved before this: booking confirmations, enquiry/template replies, invoices, gift vouchers, booking request received/cancelled, and POS receipts (pos.html 1.9.58).
- Not saved: a POS receipt for a products-only sale with no customer picked, and a booking link sent to an email that isn't a client yet (there is no client to put it on).

## pos.html v1.9.58 (16 Dec 2026)
- Email a receipt on a booking or package: ticking it no longer sends straight away. The receipt goes by itself once the booking is fully paid, and the Fully paid box says it was sent instead of asking again. With the tick off, the Fully paid box still asks as before.
- A "Send now" button stays, for a receipt before it's paid (labelled as showing what is still owing) or to send it again once paid.
- Every receipt the POS emails is saved on the customer's Emails list on their client page, with its wording, so staff can see what was sent.

## Client search while booking, and Add to this group (2026-12-16)
Keren's Options A and B, after a group added VR Hour and the quick fix made a second, blank client record. No database change; the public booking page is not touched.
- btb_app.html v16.7.1: the matching clients list shows straight under the box being typed in (Keren asked, 16 Dec).
- btb_app.html v16.7.0: New booking and New package forms: typing a name, phone (digits only, +64 = 0) or email lists matching clients from Clients; 'Use this client' puts the booking on that client (green box, 'Not them' to undo; changing the name takes the link off). Staff only: the page needs a staff login and the database only lets each login see the clients it may see. New 'Add to this group' in a booking's ⋮ menu (in-house bookings): New booking for the same client and day, starting when their game ends, same players and occasion, deposit 0, no confirmation email (all changeable); staff pick what they're adding. Saving gives both bookings one group_booking_id (POS shows one bill), adds a note, and gives the first booking the client if it had none. ?quick=group&add_to=<id> opens it (used by the front desk). The form asks you to pick a game if none is picked.
- front_desk.html v1.9.0: game pop-up has 'Add to this group' (opens the above and comes back to the front desk).
- help.html / manuals/staff-guide.md: New booking, Package, ⋯ menu and Front desk sections say how to use both.

## BtB Android app with home screen widgets (2026-12-15)
- android/ v1.7.0 (29 Dec 2026): Keren: "Could we get the widget looking at next day too?" Tomorrow's shifts and games are under today's, each day headed with its date. Once today is over, tomorrow goes on top and the dark bar shows its first game. Nothing removed.
- android/ v1.6.0 (29 Dec 2026): Keren's widget stuck at 10:22am all day, still saying "in 7 min". No countdown any more: the next game shows its start time and when it was checked, always with the day. An amber OUT OF DATE bar after an hour without an update or on a new day; tap it to update. The round arrow opens a small "Updating BtB…" box that says if it couldn't. Android's own half-hourly redraw is a second way to notice and catch up. Widget sign-in has a Phone check (last try, battery setting). Staff and technical guides updated.
- android/ v1.3.0 (build 9): new 'BtB all in one' widget (next game bar, 4 Needs you tiles in a row, today's shifts and bookings, Quick open buttons) so Keren doesn't have to fit 4 widgets together. Bigger text in every widget (about a quarter bigger). The 4 separate widgets stay.
- android/ v1.2.0 (build 8): its own app icon, Keren's pick Option C (white, navy BtB, teal and orange tiles), so it looks different from the teal BtB Staff web app icon. Name under the icon stays 'BtB'.
- android/ v1.1.0 (build 7): looks closer to the mockup after Keren tried build 6. Quick open has drawn navy line icons (res/drawable) instead of emoji. Needs you and Next game headers show just the title (no time or ↻; Today at BtB keeps them). Needs you tiles size their text to the room they have, so 'due', 'requests', 'messages' and 'jobs' aren't cut off on small widgets.
- android/ v1.0.4 (build 6): Today at BtB says 'Loading…' before its first update, instead of 'No shifts today' and 'No games booked today'.
- android/ v1.0.3 (build 5): money worked out like the front desk (new Money.kt): booking chips are Paid / Deposit paid / Not paid from payments, deposit and total (invoices still pending don't count; usual deposit from Settings > Booking config, else $35); 'Deposits due' counts only confirmed games owing a deposit (not when no deposit is asked, something is already paid, or a walk-in today). More checks added for this.
- android/ checks (no version change): app/src/test LogicTest checks sign-in name, times, game masters, jobs' remind days and saved data; GitHub runs them before each build and stops if one fails.
- android/ v1.0.2 (build 3): game masters' names show on the widgets (assigned_staff_ids is a text list; names come from staff_names() first, like the front desk); 'Staff jobs' for non-owners counts the open staff jobs given to them or to nobody (as on the front desk). GitHub also runs Android's checker (lint) and prints what it finds.
- android/ v1.0.1 (build 2): sign in with your first name, like the BtB web app (a name with no @ becomes name@btbescaperooms.co.nz; capitals don't matter).
New, in its own folder; no web page, database or website file changed.
- android/ v1.0.0 (build 1): small Android app. The icon opens the BtB web app; four home screen widgets: Today at BtB (shifts and bookings), Needs you (deposits due, booking requests, customer messages, jobs), Next game, Quick open. Staff sign in with their BtB app email and password (only the session is kept on the phone). Reads only, as the signed-in person; widgets update about every 15 minutes or with ↻.
- .github/workflows/android.yml: GitHub builds the app whenever android/ changes and puts the install file (.apk) on the repo's Releases page. Signing key made from the BTB_SIGNING_SEED secret (android/tools/make_signing_key.py); without it, a test build.

## App test fixes, Option A: page fixes only (2026-12-14)
From the full app test (findings in the project files, app-test/2026-12-14_app_test_findings.md). No database, data or email changes.
- btb_app.html v16.6.22 — 'Invoice' in 'Deposit paid?' no longer marks the deposit paid (saved as to be invoiced); Waiver button, 'Copy booking link' and the wishlist open the customer pages in /book/; Add booking / Add package can't be double-tapped; a failed client lookup stops the booking instead of making a duplicate client; deleting a game only takes it off the list if the database deleted it (and says why if it can't); booking settings can be 0 and only say Saved when saved (also business details, website wording, card surcharge); 'Send it' says when the email wasn't sent and why; removing staff asks first; adding staff, training, game photos, the games list and shift times say if they didn't save; walk-in time 2:58pm rounds to 3:00pm; names with an apostrophe no longer break the Help button; Gamemaster logins see other staff names (staff_names()); logging out reloads the app; 'today' moves on after midnight; day counts only count confirmed/completed bookings (requests shown as 'not booked yet'); rescheduling to another month loads that month.
- pos.html v1.9.57 — Vouchers only take off what is owing, and staff are asked first if part will be lost; taking one off puts back only what it took off. Product sales mark the voucher used before saving, so it can't be used twice. Reinstate and Cancel voucher ask first, check they saved, and warn if the booking still has the discount. A minus custom item needs the staff PIN. Record payment, a package's Record and Issue voucher can't double-save. Owing amounts show cents and anything under half a cent counts as Paid. Undo payment and Full balance via bank ask first. Sales summary leaves out cancelled, unfinished, enquiry and request bookings and uses each sale's saved total. The Bookings list leaves out enquiries, requests and the waitlist. Deposit received checks it saved. No more bounce back to POS home from a client's Voucher button or ?cat=. Wishlist QR and button open /book/. Stock counts down from the database's number.
- booking_widget.html v1.8.1 — 'By game' (and ?game= links) shows the enquiry box for enquiry-only games and lets customers tap Request times, like 'By date'. Enquiry form says when it didn't send and can't be sent twice. Confirm booking can't be pressed twice. If bookings can't be loaded, a 'please refresh' banner shows and times show 'Call us'. Prices show as $52.50; confirmation shows the voucher amount actually taken off. Call-to-book cutoff / request hours of 0 respected. Special person's name cleared when the occasion changes. No 'abandoned' draft once the booking is saved.
- book/gift_voucher_request.html v1.1.14 — Voucher amount must be whole dollars, $1 or more; minus player numbers refused.
- staff_portal.html v2.12.2 — Shift notes, unclaim reasons and names shown as plain text (no code can run); staff can fix and resend a queried timesheet; week signed/approved only when every entry is; NZ clock times on My hours; signing a week reports entries still clocked in or not saved; export pay falls back to the person's rate (blank if none); paid hours override can be 0; accepting a booking request for someone only counts when it really went through and shows why if not. Roster / My Week code (abandoned fix area) untouched.
- front_desk.html v1.8.1 — Cash-up counts deposits taken and gift vouchers sold that day (cash/eftpos), with a line for each; bookings with no price show 'Price not set – check in POS'.
- task_hub.html v2.11.3 — Cash-up counts deposits and gift vouchers sold that day (note corrected); monthly/yearly repeats stop at the end of the month; a double tick can't make two next copies; reopening a done repeat warns if its next copy is open; an empty incident time is set to now before saving or uploading; photo links refresh after 50 minutes.
- invoices.html v1.8.4 — Record payment turns the POS 'Invoice – not paid yet' line on each booking into the real payment (or $0 for a deposit invoice); saves bookings first and the invoice last; stops and names a booking that can't be saved; safe to retry; ignores double taps. Package invoices only take confirmed and completed games.
- client_profile.html v1.1.6 — Bookings list labels unfinished online bookings, enquiries, requests, group requests, waitlist and time requests by name instead of 'upcoming'; save says 'Not saved' if not allowed; company matching ignores capitals and spacing.
- clients.html v1.5.34 — New client form matches phone numbers by digits only (+64 counts as 0) and shows an error if updating an existing client doesn't save. Overdue to-dos use the NZ date.
- clients_mobile.html v1.3.27 — Overdue to-dos use the NZ date.
- reports.html v1.0.25 — Time requests aren't counted. Bookings list and Customers count real bookings only (cancelled still listed). Refunds labelled Refund; note that payments show on the game's date. 'New this period' uses the NZ date.
- activity_log.html v1.0.1 — 'Load more' no longer skips entries saved at the same time.

## Help page: staff guide and technical guide (2026-12-14)
- help.html v1.0.0: new page, the app's manual. Staff guide (every page and feature in plain words, no login needed so new staff can read it) and a Technical guide shown only to a signed-in owner. Search box finds any feature in both guides (word starts, so "pin" finds PIN but not shopping; "cash up" finds Cash-up); contents chips; help.html#section opens at that part. Back link returns to the page you came from. The guide text lives in manuals/ (staff-guide.md, technical-guide.md) and is built into help.html with manuals/md2help.py (see manuals/README.md).
- btb_help.js v1.0.0: new. A small "?" button in the bottom-right corner of each staff page, opening help.html at that page's part of the guide (raised above the bottom bar on Staff Portal and Task Hub, hidden when printing).
- One line added before </body> to load btb_help.js on: btb_app, staff_portal, pos, task_hub, front_desk, control_room, clients, clients_mobile, client_profile, reports, invoices, receipt_capture, activity_log, smart_devices, site_faqs, site_reviews, site_rooms. Those pages' BUILD_VERSION not changed (nothing else in them changed).

## Security review fixes C, D and E (2026-12-14)
- sql/2026-12-14_security_staff_only.sql (applied, fix C): new is_staff() (true for any login with a row in user_roles). 32 tables and the task-photos store that let any logged-in account read or change them now need a staff login: assigned_shifts, cal_events, cl_areas, cl_cashups, cl_hazards, cl_incidents, cl_issue_steps, cl_issues, daily_task_categories, daily_task_instances, email_blocks, email_presets, enquiry_templates, game_wishlist, games, general_task_instances, general_task_tags, general_task_templates, help_alerts, personal_tasks, products, push_subscriptions, quick_sales, settings, staff_shifts, task_checklist_types, task_instance_responses, task_instances, task_template_fields, task_templates, vouchers, waivers. Every real login has a role, so staff see no difference. Customer (public key) rules unchanged.
- sql/2026-12-14_security_public_lookups.sql (applied, fix D): public_find_client_id and public_create_client closed to the public and to logins (no live page used them; the old 27 Nov copy in btb-demo-files/ did). public_submit_wishlist now finds or adds the customer through public_get_client_id (spam and length limits), takes at most 30 wishes an hour, and cuts long text.
- sql/2026-12-14_security_tidy_ups.sql (applied, fix E): public key's leftover table rights on cl_todos and staff_calendar_feeds removed; staff_recurring_blocks readable by the public key for staff_id, day_of_week, start_time and end_time only (the label is staff-only); the photo clean-up and calendar sync background jobs now send the private key from the vault. sql/cron_jobs_current.sql updated to match (and now lists client-auto-statuses).
- cleanup-task-photos v2.1.0 (edge function, deployed as version 7) and sync-calendar-availability v6 (deployed as version 21): refuse any caller without the private key (401). Clean-up and sync rules unchanged.

## Activity log (2026-12-14)
- sql/2026-12-14_activity_log.sql (applied): new activity_log table. A trigger on every app table records each add, change and delete: who (login name, 'Online' for customer pages, 'System' for background jobs), when, which table and row, and for changes the old and new value of each field. Follow-on changes made by other triggers are marked automatic. Owners only can read it; nobody can edit or delete it through the app. PIN hashes, tokens, the Control Room PIN and the front desk privacy code show as (hidden). Left out: staff_calendar_busy, staff_calendar_busy_details, error_logs, push_subscriptions, staff_week_email_log. Nothing is cleared out automatically. Not recorded: emails sent and logins made by edge functions with the service key (they show as System), and reading/looking.
- activity_log.html v1.0.0: new page. Filter by person, when (today, 7 days, 30 days, everything), what and kind of change; grouped by day under teal headers; changes show old (crossed out) → new; 'What was added / deleted' shows the whole row. ?who=Name opens it on one person.
- btb_app.html v16.6.21: Settings has an 'Activity log' card next to Errors, shown to owners only.

## Moving the app out of /test/ — stage 4: switch over (2026-12-14)
- deploy.sh: TEST_REDIRECTS=on writes public_html/test/.htaccess so old /test/ page links forward (302) to /app/ or /book/, with anything after the ? kept. /test/new-site/ and non-page files are left alone.
- Email links (edge functions, changed in GitHub only; each goes live the next time that function is deployed, and until then its /test/ links forward): booking-request and weekly-availability-email → /app/staff_portal.html; shift-offer → /app/; today-request → /app/btb_app.html; customer-alert → /app/; btb-booking-confirmation invoice link → /book/invoice_request.html.
- Live website (live-site/assets/index-UCO9uSpO.js): booking box and game wishlist load from /book/ (base was /test/). Same change needed in the website source before the next rebuild.

## Moving the app out of /test/ — stage 3: copies in /app/ and /book/ (2026-12-14)
- deploy.sh now also copies every staff page (and all .css .js .json .png .svg .otf) into public_html/app/, and the customer pages (booking_widget, booking_widget_demo, waiver, invoice_view, invoice_request, game_wishlist_form) with what they load into public_html/book/. /test/ keeps working as before until TEST_REDIRECTS is switched on in deploy.sh.
- Links between staff and customer pages use ../book/ and ../app/, so they work from /test/ and from the new folders: btb_app v16.6.20 (booking page, waiver, wishlist), pos v1.9.56 (waiver), booking_widget v1.7.78 and booking_widget_demo v1.7.73-theme-demo ('Back to app'; demo pictures from /images/), invoices v1.8.3 (customer invoice links go to /book/invoice_view.html).
- .cpanel.yml is not used (the server's post-merge hook runs deploy.sh).

## Moving the app out of /test/ — stage 2: the voucher page (2026-12-14)
- The voucher page now lives at /book/gift_voucher_request.html (source: book/gift_voucher_request.html). deploy.sh and .cpanel.yml copy it, with btb_stepper.js, manifest.json, sw.js and apple-touch-icon.png, into public_html/book/.
- gift_voucher_request.html at the top of the repo is now a forwarder: anyone opening /test/gift_voucher_request.html (links already sent) goes straight to /book/, with anything after the ? kept. It stays for good.
- btb_app v16.6.19: 'Gift voucher' in the profile menu and Settings opens /book/.
- Live website (live-site/assets/routes-WawdxrL4.js): the 'Gift vouchers' button and footer link go to /book/gift_voucher_request.html. The same change is needed in the website source (BtB-code/website files) before the next rebuild, or it goes back to /test/.

## Moving the app out of /test/ — stage 1 (2026-12-14)
- New deploy.sh: run by the server's post-merge hook after each pull; copies the customer pages into public_html/book/. Only adds or replaces files. .cpanel.yml has the same copy.

## staff_portal.html
- v2.12.0 — 2026-12-14 — Staff › Logins & access is one grid: a row per login, a column per page (BtB App and Staff Portal side by side), grouped Owners, Contractors, Staff, Shared logins, with Archived folded away. New Roles box (Game master, Front desk, Manager, Admin, and any you add), kept in Settings as 'btb_login_roles'. Pick a role for someone and they get its boxes. Tapping a role's box changes it for everyone on that role, except boxes set just for one person (shown with an orange ring and a Reset to role link). Each role has a database level: Own games, All games, Manager or Admin. New password, Archive, Bring back, Block and Delete are behind the ⋯ button on each row. Nothing removed.

## gift_voucher_request.html
- v1.1.13 — 2026-12-14 — 'Which game?' starts on 'Any game'.

## staff_portal.html + staff-accounts (edge function) + btb_password.js
- staff_portal v2.11.0, staff-accounts v1.0.0, btb_password.js v1.0.0 — 2026-12-14 — Logins & access: Archive / Bring back, Delete, 'New password at next login' (password screen added to every staff page). SQL 2026-12-14_delete_staff.sql (applied).

## pos.html v1.9.55 + staff_portal.html v2.10.0 + sql/2026-12-14_staff_pins.sql (14 Dec 2026)
- This sale: the booking line shows the players for each game with − / +. Changing them changes what is owed and is saved on the booking straight away, the same as the Bookings screen. Hire bookings show the players without buttons.
- Money off and Use voucher ask whether it comes off the booking or the products. Money off or a voucher on the booking is saved onto the booking when it is paid, or when Split between people starts. This fixes the warning that came up when a sale had only a booking.
- Money off asks "Who is giving this?": staff tap their name, then type their own 4-number PIN. The sale line, the sale's notes and the booking show who gave it. The Bookings screen's Take money off asks the same.
- Eftpos, Cash and Split between people sit on one row. Split has a purple border and no fill.
- Staff Portal › My profile: new My PIN box to set or change your PIN. Staff details (owners and admins): shows whether that person has a PIN and can set a new one.
- Database: new staff_pins table (PINs kept scrambled, nobody can read it directly), every PIN must be different, 5 wrong tries locks that PIN for 5 minutes. Functions set_my_pin, set_staff_pin, staff_pin_list, check_staff_pin.

## pos.html v1.9.54 (14 Dec 2026)
- Bookings screen in the POS: picking Invoice for one booking, for a whole package, or for a person in Split now asks the same questions as the booking email's invoice form: name or company to invoice, contact person, email, phone, PO number, what the invoice should say, how they'd like to pay, billing address and anything else.
- It fills in what it knows from the customer and the booking (name, email, phone, company). Picking the deposit or the full amount fills in the amount to record, which staff can still change.
- Saving records the invoice on the booking as before, and also adds an invoice request on the Invoices page (marked From the POS) and a to-do note on the customer, the same way as the customer's own form.

## staff_portal.html v2.9.0 + sql/2026-12-14_training_stages.sql (14 Dec 2026)
- Staff › Training: new "By person" view (the default). Each person has their own card with their name on a teal bar, and every game is a row with two pickers: Running the game and Resetting. Under each picker it says who set it and when. "Show" picks one person or everyone.
- Running the game levels come from Settings (Played is added: Played, In training, Supervised only, Trained, Can supervise).
- Resetting levels: Level 1 resets with a supervisor, Level 2 resets alone and is checked thoroughly after, Level 3 resets alone with spot checks, Signed off.
- "Everyone at a glance" keeps the grid, now striped with the row lighting up, showing both levels in each box. Tapping a box opens that person's card at that game.
- My profile › My training shows each game's reset level too.
- Database: staff_game_training gets reset_level and who/when columns, stamped automatically. Every old "Can reset" tick became Signed off. The old can_reset column stays and is kept in step (Level 3 and Signed off = can reset), so the booking page's reset check keeps working.

## sql/2026-12-14_client_auto_statuses_past_owing.sql (14 Dec 2026)
- A booking whose day has passed (confirmed or completed) but isn't fully paid now keeps the client's Awaiting payment or Deposit paid badge until it is fully paid. Booked still comes off after the booking day. 11 clients with unpaid bookings from August to October 2026 gained Awaiting payment.

## clients.html v1.5.32 / clients_mobile.html v1.3.25 + sql/2026-12-14_client_auto_statuses.sql (14 Dec 2026)
- The app now puts Booked, Awaiting payment, Deposit paid and Fully paid on clients by itself, from their confirmed bookings from today on. Paid so far is worked out the same way POS does (deposit if ticked paid, plus payments, leaving out invoices still pending). Nothing paid = Awaiting payment, some paid = Deposit paid, all paid = Fully paid.
- They update whenever a booking is added, changed or deleted, and once a night, so they come off after the booking day.
- The app only takes off badges it put on itself. Badges ticked by hand stay. On the first run, hand-ticked Booked or Awaiting payment badges that matched the client's bookings were handed over to the app.
- New statuses in Settings: Deposit paid (💵) and Fully paid (💯).
- A booking marked completed now adds Complete to the client's statuses instead of replacing them all.
- The status picker shows "from bookings" beside badges the app put on.

## clients.html v1.5.31 / clients_mobile.html v1.3.24 (14 Dec 2026)
- The Book, Package booking, Voucher and Profile buttons on the client page all look the same: a teal border with dark text, filling with teal when the mouse is over them (or when pressed on the phone).
- "Hire package" on the client page is now called "Package booking".

## clients.html v1.5.30 / clients_mobile.html v1.3.23 (14 Dec 2026)
- A client can have several statuses at once (for example Booked and Player numbers to be confirmed). Each shows as its own coloured badge in the Clients list and on the client page, on the computer and the phone. Click or tap the badges to tick or untick statuses. No statuses ticked shows as No contact yet.
- The status filter on the computer finds clients who have that status among any of theirs.
- The New client form adds the chosen status to an existing client's statuses instead of replacing them.
- Database: new clients.statuses list (sql/2026-12-14_client_statuses.sql). Each client's old status was copied into it. The old status column is kept and stays in step automatically, so the automatic rules that set a status (a booking marked completed, an abandoned online booking) still work, and they replace the list with that one status as before.

## clients.html v1.5.29 / clients_mobile.html v1.3.22 (14 Dec 2026)
- Emails sent from the app now show in the client's history line by line, exactly as typed. A list of short lines (like "4 - Gregg in the Box ...") was being joined into one line on screen. The email the customer received was fine.
- Extra spaces typed in an email are kept when it sends (they used to shrink to one space).

## btb_email_blocks.js
- v1.0.5 — 2026-12-14 — Ticking a paragraph puts it where your cursor is in the message, as its own paragraph (at the end if you haven't clicked in the message since it was filled). The rest of the message, a template or your own typing, stays as it is. Unticking takes that paragraph out if it's unchanged; if you've changed it, it stays and a note says so. Changing the booking swaps the details in ticked paragraphs where they sit. Ready-made sets still build the whole message.

## clients.html
- v1.5.28 — 2026-12-14 — Ticked paragraphs go where your cursor is (btb_email_blocks.js v1.0.5).

## clients_mobile.html
- v1.3.21 — 2026-12-14 — Same as Clients v1.5.28.

## btb_app.html
- v16.6.18 — 2026-12-14 — Package cards: the customer's details (phone, email, occasion, experience, their 'Customer says' note) are hidden until you tap 'Customer details', which says if there's a note; tags such as Corporate always show. Teal date headers and the board game cafe info title bars are a lighter teal (#7dd8e3) so the dark text is easier to read. btb_app.css ?v=16.6.18.
- v16.6.17 — 2026-12-14 — Settings > Board game cafe info: each line sits in its own box with a teal title bar (title, Auto-priced, move and delete in the bar), so one item is clearly separate from the next.
- v16.6.16 — 2026-12-14 — Package cards: the customer's details are shown once at the top (phone, email, occasion, experience, played before, their 'Customer says' note, and tags every game has); each game keeps its players, its own extra tags, staff, game notes and ⋯ menu. A booking's tags are now only what's saved: before, the occasion put its tag back every time the calendar loaded, so a Birthday tag could never be taken off. List view date headers and the day title are a solid teal block with dark text; game names darker teal. Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text. btb_app.css ?v=16.6.16.

## btb_app.css
- 16.6.18 — 2026-12-14 — Date headers (.schedule-day-header, #bookingListTitle) are a lighter teal (#7dd8e3) so the dark text is easier to read.
- 16.6.16 — 2026-12-14 — Teal date headers (.schedule-day-header, #bookingListTitle; today has a dark bar on the left), darker teal game names, past calendar days #6b7280. Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## staff_portal.html
- v2.9.9 — 2026-12-14 — Roster: owners see '✕ Said no 6pm–8pm' (with their reason) in a person's row on a day they turned a shift down, even after the shift is deleted, offered to someone else or posted as open. Ask them first in Create shift shows the same warning when you pick that person for that day. Needs sql/2026-12-14_shift_offers_keep_no.sql (applied) and shift-offer v1.4.0.
- v2.9.0 — 2026-12-14 — Training by person, Running the game and Resetting levels, who set each and when (needs sql/2026-12-14_training_stages.sql).
- v2.7.1 — 2026-12-14 — Shift date headers are a lighter teal (#7dd8e3) so the dark text is easier to read.
- v2.7.0 — 2026-12-14 — Shift date headers (Your shifts, the roster, open shifts and my shifts) are a solid teal block all the way across with dark text; days with no shifts are pale teal. Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## pos.html
- v1.9.53 — 2026-12-14 — This sale can hold a booking: 'Booking payment' lists bookings with money owing (today first, search) and 'Add' puts what's owing into the sale beside products; 'Open the Bookings screen instead' keeps the old way. Paying saves the booking part on the booking (or across its package) and products as a product sale. New 'Split between people': each person pays their items and players, an equal share or an amount, by Eftpos, cash, Stripe or bank transfer, with an optional name and their own emailed receipt. Invoice asks the booking email's invoice questions, filled in where known, and saves an invoice request (Invoices page) plus a to-do note on the customer, linked to the sale. Database (Keren approved): staff logins can add invoice requests; invoice_requests.quick_sale_id. Nothing removed.
- v1.9.52 — 2026-12-14 — This sale: Use voucher, Money off and Add money now sit under the total, above Eftpos and Cash. New 'Add comment' tick box on the same line as 'Email a receipt'; ticking it opens the comment box with the 'Put on receipt' choice. Comments still save with the sale as before. Nothing removed.
- v1.9.51 — 2026-12-14 — Sale screen: '← Front desk' stands on its own on the left, with no category buttons under it. Category buttons are all about the same width (a long name goes onto two lines if needed; phones keep one row that slides sideways). Nothing removed.
- v1.9.50 — 2026-12-14 — Smaller − / + circles on This sale (44px, phones 42px; still easy to tap). New 'Comment (optional)' box on This sale: always saved with the sale (in its notes), and printed on the emailed receipt when 'Put on receipt' is ticked.
- v1.9.49 — 2026-12-14 — The purple inside the sale panel's border is a little lighter (#2a1c56, was #1a1035).
- v1.9.48 — 2026-12-14 — The sale panel on the sell screen (bright teal edge) and the booking / package receipt (teal box) have a clear border. 'Email a receipt' tick box with an email box: on the sell screen the receipt is emailed when the sale is saved (the Sale saved screen says if it went, with Try again); on bookings and packages ticking it shows the email box and Send receipt (was a link / button). Emailed receipts now list every way it was paid: deposit (how, when, and the invoice number when it was paid on an invoice), cash (given and change), Eftpos, Stripe, POLi, bank transfer, split between people, refunds, vouchers, invoices not paid yet, and what is still to pay. A booking's receipt shows its invoices (paid / sent / draft, tap to open) for admin and manager logins, with a reminder to record the payment on an open invoice if they pay it here. No database changes.
- v1.9.44 — 2026-12-14 — Bookings list date headers are a lighter teal (#7dd8e3) so the dark text is easier to read.
- v1.9.43 — 2026-12-14 — Bookings list date headers are a solid teal block (past days pale teal; today has a dark bar on the left). Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## clients.html
- v1.5.27 — 2026-12-14 — Email template title bars are a lighter teal (#7dd8e3) so the dark text is easier to read. btb_email_blocks.js v1.0.4.
- v1.5.26 — 2026-12-14 — Email templates: each template is its own box with a teal title bar holding its name; Subject sits under it. The email paragraph editor's items are boxed the same way. btb_email_blocks.js v1.0.3.
- v1.5.25 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text. btb_email_blocks.js v1.0.2.

## clients_mobile.html
- v1.3.20 — 2026-12-14 — Loads btb_app.css?v=16.6.18 and btb_email_blocks.js v1.0.4 (lighter teal title bars).
- v1.3.19 — 2026-12-14 — Email paragraph editor items boxed with a teal title bar (btb_email_blocks.js v1.0.3).
- v1.3.18 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text. Loads btb_app.css?v=16.6.16 and btb_email_blocks.js v1.0.2.

## btb_email_blocks.js
- v1.0.4 — 2026-12-14 — Paragraph editor title bars are a lighter teal (#7dd8e3) so the dark text is easier to read.
- v1.0.3 — 2026-12-14 — Paragraph editor: each paragraph is its own box with a teal border and a teal title bar holding its name and order, so one paragraph is clearly separate from the next.
- v1.0.2 — 2026-12-14 — Darker grey for the small help lines.

## client_profile.html
- v1.1.5 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## invoices.html
- v1.8.2 — 2026-12-14 — Invoice requests made on the POS sale screen show as 'From the POS'. Opening one puts the sale's products on the invoice as lines (plus the booking's lines if a booking was in the sale); a products-only request starts an 'other charges' invoice with their details filled in.
- v1.8.1 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## invoice_request.html
- v1.1.2 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## receipt_capture.html
- v1.2.1 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## reports.html
- v1.0.24 — 2026-12-14 — 'Sales with comments' shows just the comment for a sale split between people on the POS.
- v1.0.23 — 2026-12-14 — Products report has a 'Sales with comments' table: each POS sale with a comment (date, items, total, how paid, who sold it, the comment).
- v1.0.22 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## task_hub.html
- v2.11.2 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## site_faqs.html
- v1.0.5 — 2026-12-14 — FAQ title bars are a lighter teal (#7dd8e3) so the dark text is easier to read.
- v1.0.4 — 2026-12-14 — Each FAQ is its own box with a teal title bar (number and question); hidden FAQs are pale teal instead of faded. Darker teal links.
- v1.0.3 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## site_reviews.html
- v1.0.5 — 2026-12-14 — Review title bars are a lighter teal (#7dd8e3) so the dark text is easier to read.
- v1.0.4 — 2026-12-14 — Each review is its own box with a teal title bar (name, stars, pinned); hidden reviews are pale teal instead of faded.
- v1.0.3 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## site_rooms.html
- v1.0.3 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## shift_offer.html
- v1.1.2 — 2026-12-14 — Grey text darkened for easier reading: light grey (#9ca3af, #6b7280) is now dark grey #4b5563, still a little lighter than main text.

## btb_email_blocks.js
- v1.0.1 — 2026-12-14 — The paragraph tick boxes sit in columns (as many as fit, fewer on a phone), so a longer list stays short.

## btb_update_check.js
- v1.0.0 — 2026-12-14 — New shared script: when the page opens, and when you come back to its tab (at most every 5 minutes), it looks at the live copy; if the BUILD_VERSION differs, a bar at the bottom offers Reload. Never reloads by itself. Used by clients.html and clients_mobile.html.

## clients.html
- v1.5.24 — 2026-12-14 — Paragraph tick boxes in columns (btb_email_blocks.js v1.0.1) and the Reload bar (btb_update_check.js). The 14 Dec paragraph picker didn't show on a Clients page that was still an older copy; the bar stops that happening unnoticed.

## clients_mobile.html
- v1.3.17 — 2026-12-14 — Same as Clients v1.5.24: paragraph tick boxes in columns, and the Reload bar.

## database: owners' shifts from game bookings
- 2026-12-14 — Owners' shifts are added, moved and removed automatically from their game master bookings, 30 minutes either side (sql/2026-12-14_owner_gm_shifts.sql). Hand-made shifts are never changed.

## shift-offer (edge function)
- v1.4.0 — 2026-12-14 — A 'no' is kept when the shift is offered to someone else or posted as open (only asks still waiting or with a question are taken back). Pressing the same answer twice no longer alerts the owners twice. Supabase version 6.
- v1.3.0 — 2026-12-14 — Shift requests go to the personal email; the work email is used only if there is none.

## shift_offer.html
- v1.1.1 — 2026-12-14 — More room inside the Yes / No / Question buttons.
- v1.1.0 — 2026-12-14 — Shows their shifts from today up to the offered one, and labels your note 'A note for you'.
- v1.0.0 — 2026-12-14 — New page: the answer page for a shift offer email. Shows the shift and Yes / No / Question buttons; No takes an optional reason and Question needs a question typed. Nothing is answered until the person presses Send, so email link checkers can't answer for them. Talks to the shift-offer edge function with the private link code.

## shift-offer (edge function)
- v1.2.0 — 2026-12-14 — Email buttons are now padded table cells so the words don't run together (some mail apps drop padding on links). Note shows on its own line. offer takes copy_to_me: the person asking gets a copy marked 'Your copy', whose buttons don't answer for the staff member. Supabase version 4.
- v1.1.0 — 2026-12-14 — Offer email lists the person's shifts from today up to the offered one, and labels the note 'A note for you'. New preview action (owners/managers): builds the email for a person and a made-up or real shift without offering anything; can email the sample to an owner only, marked SAMPLE. Supabase version 3.
- v1.0.0 — 2026-12-14 — New. Ask one staff member whether they want a shift. offer (owners/managers: email with YES / NO / QUESTION buttons plus a phone notification; refuses if they already have an overlapping shift), withdraw (take the offer back, optionally post as open), look and answer (from the email link or the Staff Portal). YES makes it their shift; NO and QUESTION keep it held and alert the owners by phone notification and email. verify_jwt off: checks the login or the private link code itself.

## btb_email_blocks.js
- v1.0.0 — 2026-12-14 — New shared script for the Email box on Clients (computer and phone): tick paragraphs to build a message, save sets of ticks as ready-made emails, edit paragraphs (owners and managers), and fill in first name, game, date, time and players from the client's upcoming booking. New tables email_blocks and email_presets (sql/2026-12-14_email_paragraphs.sql).

## clients.html
- v1.5.23 — 2026-12-14 — Email box: paragraph picker and booking details (btb_email_blocks.js). Templates fill the same fields. Sending is refused while a field is unfilled.

## clients_mobile.html
- v1.3.16 — 2026-12-14 — Same paragraph picker and booking details as Clients v1.5.23.

## smart_devices.html
- v1.0.0 — 2026-12-14 — New page: Plugs & cameras. Shows the Grid Connect smart plugs (on/off for each socket, online dot) and cameras (Watch live on tap, stops after 10 minutes or on Stop), through the new btb-smart-devices edge function. Until the Tuya cloud project is set up it shows what's still to do. Owners, admins and managers only (btb_access.js). Error logger included.

## btb-smart-devices (edge function)
- v1.0.0 — 2026-12-14 — New. Talks to Tuya's cloud API for the Grid Connect devices (Grid Connect runs on Tuya). Actions: status, list, switch (one socket on/off), stream (a short-lived HLS live-view address for a camera). Owners, admins and managers only. Needs Edge Function secrets TUYA_ACCESS_ID, TUYA_ACCESS_SECRET, TUYA_UID and TUYA_ENDPOINT; answers 'not set up yet' until all four are there. The Tuya keys never go to the web pages.

## front_desk.html
- v1.4.0 — 2026-12-12 — Staff jobs show each checklist once: open copies of the same checklist are one row that opens the copy furthest along, with 'N copies open'.
- v1.3.1 — 2026-12-12 — Deposits not paid counts today's games only. Shifts list moved under Today's games. Count tiles in one slim row and smaller Sell buttons, so Staff jobs has room for several checklists.
- v1.3.0 — 2026-12-11 — 'SHIFTS TODAY (Sat 12 Dec)' list above Staff jobs, from the Staff Portal roster (assigned_shifts): time and first name, back-to-back shifts for the same person joined up, a green dot for who's on now, finished shifts faded, standby marked. Open (unfilled) shifts aren't listed.
- v1.2.1 — 2026-12-11 — The front desk login has no 'Open in calendar' button in game pop-ups.
- v1.2.0 — 2026-12-11 — Privacy code: an owner sets a tap code (owner banner › Privacy code). The screen is 2 rows (A top, B bottom) by 3 columns (1–3); staff leave the privacy screen by tapping those parts in order, with nothing shown while tapping. No code = tap anywhere. Saved in settings (front_desk_privacy_code). The privacy screen stays up after a reload.
- v1.1.0 — 2026-12-11 — Game masters now show (staff names read the same way as the BtB App's first load). A game counts as Done once its time is over, so games that never used Control Room no longer say Finishing. Paid badge on each game (✓ Paid / Deposit paid / Not paid). The booking's calendar tags (Birthday, Corporate…) and occasion show on the card and in the pop-up. Take payment only shows when money is owing, opens POS on just that booking and comes back. Sell shortcuts (VR casual, Voucher, Board game, General sale, Open full POS) that come back after the sale; Game lookup has a Sell button for games in stock. Buttons for pages this login can't use are hidden, and the front desk login has no BtB App link. New front desk logins no longer get Control Room ticked.
- v1.0.0 — 2026-12-11 — New page for the 14" front desk touch screen. Big clock; today's games (on now with timer, next up, later, done) showing time, game, first name and last initial, players and game master, with Not reset / Not set up / Balance to pay / Birthday / Note tags. Help alerts banner with Got it (also shows over the privacy screen). Count tiles for customer messages, booking requests, deposits not paid (next 30 days) and things to fix. Staff jobs: today's checklists (opens Task Hub) and due to-dos (tick with who did it, repeat makes the next one, Undo). Quick book: open times for today or tomorrow, opens the BtB App's New booking form and comes back. Game lookup: search the shop's games (price, RRP, in stock, players, age, description, condition; no cost prices) with a link to reviews online. Private details (phone, email, money, notes, message text) only in pop-ups that close after 30 seconds. Privacy button shows just the logo and clock. Its own login: when an owner is signed in, a banner offers 'Set up front desk login' (a Gamemaster login with no staff record and only Calendar, Clients, POS, Task Hub, Control Room ticked). Refreshes every 30 seconds. Error logger included. (admin/manager/gamemaster/owner)

## btb_icon.js
- v1.0.0 — 2026-12-07 — New shared helper: a game icon is an emoji or a picture link; gameIconHtml() shows either at emoji size, gameIconText() for text-only places.

## btb_stepper.js
- v1.0.0 — 2026-12-07 — New shared script: big − / + buttons beside any number box marked data-stepper (players), including boxes added to the page later.

## btb_access.js
- v1.0.1 — 2026-12-11 — The 'No access' screen only offers Staff Portal to logins that have it ticked; the front desk login gets 'Go to the front desk' instead of 'Go to the BtB App'.
- v1.0.0 — 2026-11-28 — New shared page access check used by the staff pages (tick or role from Settings > Logins & Roles; admins always allowed; covers the page with a 'No access' screen; never locks out when offline).

## receipt_capture.html
- v1.2.0 — 2026-12-02 — PDF receipts: new 'Upload a PDF receipt instead' button under the photo box (PDFs up to 15 MB, saved as-is to the private receipts bucket). Saved PDF receipts show an Open PDF button and a red PDF icon in the list; the 'no photo' warning now says 'photo or PDF'. Photos work as before. No database change.
- v1.1.3 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). (admin/manager/owner)
- v1.1.2 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.1.1 — 2026-11-23 — Check tab: "Add to this" now sets the product's cost price to the average (weighted by stock on hand; takes the new cost if the product had none or 0 in stock) and shows the change before saving; warns if the sell price entered differs from the product's. "Checked — add to stock" with the same name as an existing product asks for a label (e.g. worn box) and saves it as "Name (label)" so the two copies are told apart in the POS. Each copy's real cost stays on its receipt item.
- v1.1.0 — 2026-11-23 — New Check tab (purple count = For resale items waiting). Tap Check on an item: name in the shop, sell price, cost each (from the receipt), category, how many, condition / what was checked, and optional players, age, RRP and staff notes. "Checked — add to stock" makes the product (active, with cost price, condition, and who checked it and when). Similar product names are shown so you can "Add to this" instead (stock goes up by how many; its cost price is kept; inactive products are made active). "Not selling" records why (can be undone). Done list shows outcome, who and when. Products are only made once checked, so unchecked games never show in the POS or the shop (no POS change needed). Once checked, that item on the receipt is locked (can't be removed or retyped). Tabs shortened to New / Receipts / Check.
- v1.0.0 — 2026-11-23 — New page (replaces EasyExpense for capture). Take or choose a photo of a receipt (shrunk to save space, stored in the private 'receipts' bucket), enter date, shop, total, how it was paid and GST (tax invoice with GST number / second-hand claim / none / not sure; GST to claim worked out as 3/23 of the total, editable). The GST type and number are filled in automatically from the last receipt from the same shop. Add what was bought: name, qty, cost each, and a type (For resale / Props / Expense / Other); "Split total evenly" shares an op-shop lump total across the items to the cent. Save draft or Save receipt (checks date, shop, total, item names; warns if items don't add up to the total or there's no photo). Receipts list with All / Drafts / Void and search; tap to edit; Void and Restore (nothing is deleted — removed items are marked removed). Own home-screen icon via manifest_receipts.json; back link to BtB App. Manual entry only for now — automatic reading needs an Anthropic API key. For-resale items don't reach products yet (Check & price screen is next). Error logger included.

## booking-calendar-feed (edge function)
- v1.0.0 — 2026-12-08 — New. Phone calendar links (no login; the secret code in the link is the protection, verify_jwt off). c=mine = bookings the person is GM for; c=all = every booking, owners only. Shows game, customer, players, GM, phone, occasion, notes; hire-outs show venue and drop-off/pick-up. Cancelled = 'CANCELLED – …' shown as free; requests and group requests labelled; abandoned, enquiries and waitlist left out. 60 days back to about 13 months ahead. Event IDs end in @btb-bookings. Read only.

## sync-calendar-availability (edge function)
- v5 — 2026-12-08 — Skips BtB booking events (ID ending @btb-bookings) if they come in through someone's own calendar feed (e.g. 24me merging the BtB phone calendars into Joolz's feed), so bookings never turn into personal busy time. Supabase v20.

## weekly-availability-email (edge function)
- v1.2.0 — 2026-12-07 — Can be resent from the staff portal by an owner/manager with the latest info, marked 'Updated' (not logged, Sunday email still goes). Group requests show as one orange 'Group request — not confirmed yet' line; booking requests in orange; abandoned bookings left out.

## pos.html
- v1.9.42 — 2026-12-12 — New sell screen (the 'split till') for the 14" touch screen and phones: big category pills (plus Sell a voucher and Booking payment), big product tiles showing price, stock and how many are in the sale, the sale on the right with big − / + buttons and a big total, Eftpos and Cash buttons (Cash shows the change to give), Other ways for Stripe, bank transfer or invoice, a big number pad for money off, add money and type-the-price items, and a 'Sale saved' screen. A double tap can't save a sale twice. On phones the tiles fill the screen and a teal bar at the bottom opens the sale. Sales, stock and vouchers save exactly as before; the old screen's markup is kept in a hidden template.
- v1.9.41 — 2026-12-12 — A booking whose total is $0 (e.g. fully paid by a voucher) shows as Fully paid. Before, a saved $0 total was read as 'no price', so the normal game price showed as owing.
- v1.9.40 — 2026-12-11 — Works with the front desk screen (?from=front_desk): a '← Front desk' button in the corner; ?cat= opens VR, Vouchers, Board games or General sale; ?product= puts that game in the cart; Take payment shows only that booking (or its package); after a booking is fully paid, a product sale, or a voucher (with a 'Done — back to the front desk' button) it goes back to the front desk. Nothing changes when POS is opened any other way.
- v1.9.39 — 2026-12-11 — Group bookings have an 'Add a product' button (drinks, VR casual, games to buy), also linked from the Add item screen.
- v1.9.38 — 2026-12-10 — Activate voucher has an optional 'Statement ref / comment' box, saved to the voucher notes and shown on the card.
- v1.9.37 — 2026-12-10 — Activate voucher has a 'Date paid' box (defaults to today, can't be in the future); the voucher card shows the date paid.
- v1.9.34 — 2026-12-07 — Voucher-by-players and add-a-room Players boxes get big − / + buttons (btb_stepper.js).
- v1.9.33 — 2026-12-07 — Every voucher email (quick send on issue, Activate, Attach/Resend design) now also logs to the linked client's Emails/Calls/Notes timeline, the same way enquiry emails already do — it wasn't doing this before, so a sent voucher never showed up on the client's profile. Paired with btb-admin edge function v32.
- v1.9.32 — 2026-12-07 — Hover tooltip now shows above the cursor by default (dropping below only if there's no room above the button), so a larger-than-default mouse pointer doesn't sit over the text and hide it.
- v1.9.31 — 2026-12-07 — New "View" link, on the voucher card (once a design's been emailed) and in the Resend design panel, that opens the actual design image that was uploaded, in a new tab. Backed by btb-admin edge function v31 ('get_voucher_design_url', a short-lived signed link since the storage it's kept in is private).
- v1.9.30 — 2026-12-07 — New "Preview email" button on the Attach design / Resend design panel: opens exactly what the customer will receive (personal message, voucher code box, and the How to pay box if still unpaid) in a new tab, with nothing uploaded or sent. Doesn't show the design image itself, since that's only an email attachment, never part of the message body.
- v1.9.29 — 2026-12-07 — Resend design panel fixes: a green confirmation line now says clearly when a design is already attached and can just be resent (the plain "Choose file / No file chosen" box looked like nothing was attached); the customer email now also falls back to the last "Emailed to" address in the voucher's notes when no client is linked yet; sending now links the voucher to a real client record by email if it wasn't linked already (same find-or-create as issuing); and the default personal message no longer thanks the customer for a payment on a voucher that's still unpaid.
- v1.9.28 — 2026-12-07 — Hover help text (Activate, Cancel, Mark unpaid, Reinstate, Attach design & send, Remove, Undo, Edit deposit reference, etc.) now shows in a small dark bubble that follows your mouse, instead of the browser's own tooltip, which can't be seen properly or positioned. Works everywhere across POS, including buttons added later. The voucher 'Attach design & send' button and panel relabel themselves to 'Resend design' once a design has already been emailed for that voucher (same upload-or-resend behaviour as before, just clearer wording).
- v1.9.27 — 2026-12-07 — Voucher emails for a still-unpaid (pay-later) voucher now include a "How to pay" box with the bank account details (from the invoice template: Keane and Matthews Partnership, 38-9022-0859175-00) and the voucher code as the payment reference. Every voucher send (quick send on issue, Activate, and Attach design & send) can also CC a second email address, e.g. your own, for a copy. Paired with btb-admin edge function v30 (send_voucher_email accepts an optional cc).
- v1.9.26 — 2026-12-07 — New "Attach design & send" button on each voucher card (purple photo icon): upload a finished voucher design image (made in Canva or anywhere else) against that specific voucher and email it as an attachment, any time after the voucher was issued — not just at issue time. The card shows "📎 Design emailed <date>" once sent. Backed by a new private 'voucher-designs' storage bucket and two new columns on vouchers (design_image_path, design_sent_at). Paired with btb-admin edge function v29 ('upload_voucher_design' action; send_voucher_email now accepts an optional designPath and attaches that file).
- v1.9.24 — 2026-12-05 — Deposit and payments now show above the total; the total shows what's left to pay (small 'Balance owing' line removed). New ✎ button edits the deposit reference.
- v1.9.23 — 2026-12-05 — Split: an online deposit or earlier payment now counts as player(s) already paid, so each remaining person shows their own share (e.g. $35), not the balance divided by everyone.
- v1.9.22 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). Role fallback is now Gamemaster Own.
- v1.9.21 — 2026-11-28 — No longer signs you out when the internet drops or Supabase is down (refresh retries in a minute; session check only signs out on 401/403). Login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.9.20 — 2026-11-26 — When a booking or package becomes fully paid, a green "✓ Fully paid" box now offers to email the receipt (customer's email filled in and can be changed; packages use the email on file). It goes back after Send receipt or No thanks (phone closes the pop-up). Nothing removed.
- v1.9.19 — 2026-11-26 — Ready to pay tidied: amount box full width, bigger payment-method buttons, and "↔ Split" now sits right next to the green Record button (it was a small grey button further down; while splitting there's a clear "✕ Close split — pay as one" button). When a booking or package becomes fully paid (Record, Full balance via bank, or the last person in a split) it shows "✓ Fully paid — going back…" and goes back by itself; on a phone it closes the pop-up. Header fits on one line on phones (version number hidden there). Nothing removed.
- v1.9.18 — 2026-11-26 — Tapping the red "owing" badge on the calendar opens the booking here with Ready to pay already open (for a package, the whole package's Ready to pay). On phones, a booking opened from a calendar link now pops up instead of just showing the list. Nothing removed.
- v1.9.17 — 2026-11-24 — New "↩ Give a refund" on a booking: amount, how it was given back and a reason. It's saved as a negative payment (shown as "↩ Refund (reason) +$X" in the payment history). If the refund is more than the customer overpaid, the rest also comes off the booking's price, so the booking doesn't show money owing. Nothing removed.
- v1.9.16 — 2026-11-24 — Voucher codes only work once the voucher is paid (active); an unpaid "requested" voucher is refused, and a voucher can't be used twice at the same moment. Booking saves (payments, extras, discounts, players, splits, vouchers) are now checked — if a save fails you're told and nothing changes — and only what POS changed is saved, on top of the latest saved booking, so deposits/payments recorded elsewhere are never undone. Split payments now share what is actually still owed (after deposit, earlier payments, discounts and vouchers). Removing a product from a booking puts it back in stock; removing a voucher makes it usable again. A discount can't be more than the total, and POS warns if the customer has now paid more than the new total. Group payments stop and say so if a save fails. Nothing removed.
- v1.9.15 — 2026-11-23 — "Deposit received" form: amount, date received, method, bank reference; shown in payment history; undo asks first and clears the details; saves checked.
- v1.9.14 — 2026-11-23 — Abandoned online checkouts no longer appear as bookings.
- v1.9.13 — 2026-11-22 — Gift vouchers now record when they were paid (new vouchers.paid_at): set when a voucher is issued paid or marked paid, cleared on Unpay, so reports count voucher sales in the right period. Marking paid / unpaid now shows an error if the save fails. Back link to the main app now says "← BtB App" (was "← App"). Nothing removed.
- v1.9.12 — 2026-11-22 — Hire bookings in POS are priced from the stored hire total (game price + GM fee + travel + extra charges), not in-house per-player pricing. Shows a Hired out details box (venue, GM, drop-off/pick-up) and a line for each fee/extra; emailed receipts list them too; no player +/- on a hire so the price can't be overwritten.
- v1.9.11 — 2026-11-22 — Hire bookings show "🚚 Hired out · games · venue" in the booking list instead of player counts.
- v1.9.10 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v1.9.9 — 2026-11-03 — Fixed "Go to POS" (btb_app.html booking 3-dot menu) not finding bookings more than ~4 weeks ahead. The POS Bookings list only loaded up to 27 days from today, so a far-future booking (e.g. 18 Dec seen on 3 Nov) was never loaded and POS showed nothing selected. When POS is opened with ?booking=&date=, it now also extends the load range to that date (new `posRangeEndOverride`, cleared whenever Bookings is opened normally). Normal opening unchanged; nothing removed.
- v1.9.8 — 2026-09-01 — Group bookings (rooms/VR/cafe sharing a group_booking_id) now show and pay as ONE connected item: collapsed into a single list row ("GROUP" tag), itemised combined view with one Total, one payment recorded and split proportionally across the linked rows so per-game revenue reporting stays accurate. Staff can add another room/VR/cafe to an existing group ("+ Add item"), and email one combined receipt. Waivers/vouchers/products/split-by-person/per-item discounts still work exactly as before — tap any line item in the group view to open that one room individually, with a "← Back to group booking" link to return. Built additively — no existing single-booking functions were modified, only new group-aware functions layered on top. Excludes unconfirmed `group_request` rows from the POS list entirely (those need staff review/confirm first).
- v1.9.7 — 2026-08-31 — Removed dead `tags`/`statuses` code (variable, loadSettings handling, saveTags/saveStatuses) — these were loaded from and written back to Supabase on every settings save but never actually rendered or read anywhere in this file. The real Tags/Statuses editor lives in btb_app.html; pos.html never had a screen for them. No behaviour change.
- v1.9.6 — 2026-08-30 — Suite-wide mobile viewport fix: app shell and bottom sheets/bars now use 100dvh (with 100vh fallback) instead of 100vh, so the layout doesn't get clipped behind the browser's address bar toolbar on phones. Added safe-area-inset-bottom padding to the home screen, product-sale footer, payment screen, voucher list, booking drawer, and totals bar so nothing sits under the iPhone home-indicator area.
- v1.9.5 — 2026-08-30 — Timezone consistency fix: voucher list Issued/Used dates now explicitly force Pacific/Auckland instead of relying on the device's local timezone.
- v1.9.4 — 2026-08-30 — Product Sale search box now clears itself as soon as you tap a product tile (fixed-price or variable-price), so the full grid is back and ready for the next search.
- v1.9.3 — 2026-08-30 — "Take money off" and "Add money" amount fields on the Product Sale payment screen now have +/- $1 stepper buttons either side of the amount, same style as the v1.9.2 variable-price popup (fixed-width input so the buttons don't get pushed off-screen).
- v1.9.2 — 2026-08-30 — Fixed the variable-price stepper popup (v1.9.1) — the price input had no fixed width, so on narrow phone screens it grew wide enough to push the +/- buttons off the edge of the popup. Input is now a fixed 86px wide and the buttons are visible.
- v1.9.1 — 2026-08-30 — Variable-price product entry (added in v1.9.0) now uses a proper popup with +/- 10c stepper buttons and a direct price field, instead of a plain browser prompt() — easier to nudge the price up/down on a tablet.
- v1.9.0 — 2026-08-30 — Product Sale — tapping a product with the new "Variable price" flag (set in Settings → Products) now prompts for a price each time (pre-filled with its saved sell_price, editable) instead of using a fixed price — for items like single board game pieces. Also added an "➕ Add money" tile next to "Take money off" on the payment screen — same reason+amount pattern, but adds a positive line to the cart instead of subtracting. Backed by new products.variable_price column (boolean, default false).
- v1.8.0 — 2026-08-29 — Added a tappable clock to the header — opens a "Sales Snapshot" popup with a running total for Today / This Week (Monday start) / This Month, or a custom date range. Breaks the total down by product category (pulled straight from each sale's stored cart items, so it reflects what was actually sold), plus an "Include escape room bookings" checkbox (on by default) that folds in booking payments/deposits as their own "Escape Room Bookings" line. Built for quickly checking how a trade show or event is trading. Also: POS home tile grid now shows 4 columns on screens ≥900px wide (was always 2, even on tablet/desktop) — phones unaffected.
- v1.7.2 — 2026-08-28 — Removed dead "Manage Products" code: renderProdCatTabs, renderProdList, addProduct, deleteProduct, toggleProdActive, toggleProdFavourite, toggleProdTradeShow, exportProductsCSV, importProductsCSV, and the prodCatFilter/PROD_CATS state — none of these had any matching HTML element on the page (no prodList, prodCatTabs, newProdName, csvMsg, etc anywhere), so there was never a button or menu entry that opened this screen. It was confusing dead code sitting alongside the actual working product editor, which is Settings → Products in btb_app.html. loadProducts (which the working Product Sale grid and Quick Sale both depend on for the products array) was kept as-is.
- v1.7.1 — 2026-08-28 — Added a "🎮 Game Wishlist" tile to the POS home screen. Tapping it opens a small popup with a QR code (generated via api.qrserver.com, pointing at game_wishlist_form.html on this same site) so a customer can scan it and submit a wishlist request on their own phone, plus an "Open form on this device" button for staff to fill it in directly on the tablet. No schema/DB changes — reuses the existing public game_wishlist_form.html page.
- v1.7.0 — 2026-08-28 — Product Sale screen redesign. Product grid is now a fixed 3 columns (was auto-fill, 2-4 depending on screen width). The always-on cart+payment footer is replaced with a compact "Ready to pay →" bar; tapping it opens a full-screen payment view matching the booking-payment look — a colour-tinted cart card listing items/vouchers/discounts with amounts, then colour-coded payment method buttons (Cash/Eftpos/Stripe/Bank/Invoice), same style as booking payment. Added brand-new "Use voucher" and "Take money off" tiles to Product Sale (previously only available on booking payments) — voucher search/apply and reason+amount discount both work the same way as bookings, and both simply add a negative-amount line to the cart (no schema changes, no new columns). Unlike the booking flow, an applied voucher is only marked "used" once the sale actually completes, not the moment it's applied — so backing out of a sale never leaves a good voucher stuck as used. Quick Sale popup and the booking-payment product picker are unchanged — Quick Sale currently has no button anywhere in the app pointing to it (flagged for Keren, not touched in this session).

## Database (Supabase RLS — no file/BUILD_VERSION, tracked here for record)
- 2026-12-14 — Keep a 'no' (sql/2026-12-14_shift_offers_keep_no.sql, applied): shift_offers gets shift_date, start_time, end_time (copied from the shift by trigger shift_offers_copy_times); shift_id now ON DELETE SET NULL, so deleting a shift keeps its offers and their answers. Restored Jorja's 'no' for Wed 16 Dec 2026 6pm–8pm (lost when the shift was deleted; details from the owner alert email, no reason given).
- 2026-12-14 — Shift offers (sql/2026-12-14_shift_offers.sql, sql/2026-12-14_shift_offers_trigger.sql, applied): assigned_shifts status 'offered' and column offered_to; new table shift_offers (one row per ask: person, private link code, waiting/yes/no/query/withdrawn, note, their question or reason). Staff can read only their own offers, owners/managers all; no public access (the answer page goes through the edge function). The shift self-edit guard now lets the service role through so YES can assign the shift.
- 2026-12-07 — Invoices follow booking payments: function sync_invoices_from_booking() + trigger trg_sync_invoices_from_booking (after update of payments/deposit_paid/deposit_amount on game_bookings). Every non-void invoice containing the booking gets paid_amount = deposits paid + payments (not pending 'invoice' ones) on its bookings, capped at its total; sent→paid when cleared (paid_at set), paid→sent if it drops; drafts only get the amount. Security definer, errors only warn (never block a POS save).
- 2026-12-07 — Website goes live from GitHub: live-site/ folder (root build of the website). The server repo (public_html/test) updates by git pull, not cPanel Deploy, so .cpanel.yml never runs; a post-merge git hook on the server copies live-site into public_html after each pull (index.html, site-text.json, favicon, assets/, images/; .htaccess left alone; nothing deleted). See live-site/README.txt.
- 2026-12-07 — Website (source in BtB-code/website files): 'Gift vouchers' button in the top-of-page buttons (wording editable as hero.voucher in Website wording) and a 'Gift vouchers' link in the footer, both to gift_voucher_request.html. Rebuilt new-site/ (test copy) and BtB-code/GO-LIVE-site (live copy for public_html).
- 2026-12-07 — invoices.customer_note column (Keren ran it). Two new website FAQs (site_faqs): 'Can I cancel or change my booking?' and 'Can we bring fewer people than we booked for?' (booking policy). Edge functions btb-public v6 (invoice_view returns customer_note) and btb-booking-confirmation v1.9.0 (booking policy in every confirmation email) deployed with Keren's OK (btb-public Supabase v6, btb-booking-confirmation Supabase v22).
- 2026-12-07 — Edge function btb-booking-confirmation v1.8.0 (deployed as version 21 with Keren's OK): asks for the deposit set on the booking (blank = $35 per game, 0 = no deposit box); single bookings with the deposit already paid say "received — thank you" instead of asking again.
- 2026-12-07 — Edge function btb-booking-confirmation v1.7.0 (deployed as version 20): pay by invoice — when a sent or paid invoice already covers the booking/package, the confirmation says it's paid by invoice (number, amount, due date) instead of asking for a $35 deposit, and leaves out the deposit/balance lines, the 'Need a tax invoice?' link and the payment options. Its history note in Clients now has a subject and shows as sent. Used to send Olivia Sila's package confirmation (INV-1176) with Keren's OK.
- 2026-11-28 — Roles lock-down (sql/2026-11-28_roles_lockdown.sql, run by Claude with Keren's OK): staff can't make themselves Owner or change their date of birth; Gamemaster Own logins only see bookings they run/made/are asked to run, and only those bookings' clients, client emails/notes and waivers (new created_by_staff columns on game_bookings and clients, filled in automatically); new staff_booking_slots(from,to) function gives all staff booking times without customer details; settings and games can only be changed by admin/manager; page ticks reset: Gamemaster Own = calendar, clients, POS, Task Hub, Control Room, Staff Portal; Gamemaster (Liam) = calendar, POS, Task Hub, Control Room, Staff Portal; managers also get Staff Portal + Reports.
- 2026-11-26 — Repo tidy, removed with Keren's OK: "Janet's Context Profile.pdf" (personal staff document should not be in this public repo) and backup/nightly-db-backup.yml (unused draft; the real nightly backup runs from the private keren-btb/btb-backups repo). Test login joolz@joolz.me.uk (no role, no staff record) deleted from Supabase Auth.
- 2026-11-26 — Edge function source backed up to GitHub. Only 3 of the 12 deployed edge functions were saved in this repo; the nightly btb-backups database dump does NOT include function code. Copied the live deployed source of the other 9 into edge-functions/: btb-admin (v28), btb-booking-confirmation (v1.6.0), btb-inbound-email, btb-notify (v1.0.0), btb-public (v4), cleanup-task-photos (v2.0.0), fillout-intake, sync-calendar-availability (v4), weekly-availability-email (v1.1.0). Rule from now on: whenever an edge function is deployed, its source is saved here too. Secrets (RESEND_API_KEY, VAPID keys, FILLOUT_WEBHOOK_SECRET, RESEND_WEBHOOK_SECRET) are NOT in the repo on purpose — they'd need re-entering in Supabase if the project were rebuilt.
- 2026-11-26 — bookings-safety-copy v1.1.0: now sent only to btbescaperooms@gmail.com (not Keren's/Joolz's inboxes), where a Gmail filter puts it under the label "BtB Safety Copy" and skips the inbox. Config keys: safetyCopyTo (list), safetyCopyIncludeOwners (true to add owners back). Still 7am and 1pm NZ.
- 2026-11-26 — Outage backups (after the 26 Nov Supabase outage). New edge function bookings-safety-copy v1.0.0 (edge-functions/bookings-safety-copy): emails the owners + the BtB Gmail a list of the next 7 days of bookings (time, game, customer + phone/email, players, GM, total/deposit/payments, hire details, notes) at 7am and 1pm NZ; hours and extra addresses editable in btb_booking_config (safetyCopyHours, safetyCopyExtraTo). pg_cron job bookings-safety-copy runs it hourly at :10 (sql/2026-11-26_bookings_safety_copy_cron.sql). New Cloudflare Pages Function functions/api/booking-fallback.js v1.0.0 for booking_widget v1.7.57's backup request form (needs RESEND_API_KEY in Cloudflare Pages). 3 owners' jobs added to Task Hub for Keren: Resend key in Cloudflare, private btb-backups repo for the nightly backup, UptimeRobot alerts. Nothing removed.
- 2026-11-23 — receipt_lines: removed (soft remove), stock_outcome (added / merged / not_selling), stock_note, product_id, checked_by, checked_by_name, checked_at — for the Check tab in receipt_capture.html v1.1.0.
- 2026-11-23 — Receipt capture: new tables receipts and receipt_lines (owners, admins and managers only; no delete — void/removed instead; public key has no access), private storage bucket 'receipts' (same people can upload/view). products: new needs_check (default false, all existing products unchanged), receipt_line_id, checked_by, checked_by_name, checked_at, condition_notes — for the coming Check & price screen.
- 2026-11-23 — invoices.deposit_due. Edge functions: btb-booking-confirmation v1.6.0 (force send for staff), btb-admin v28 ('confirmation_email' preview/send, staff only), btb-public v4 (invoice view includes deposit_due).
- 2026-11-23 — Invoices: new tables invoices and invoice_requests (admin/manager only), sequence invoice_number_seq starting 1175 + next_invoice_number() (admin/manager), game_bookings.public_token (private link for the invoice details page; anon may set it on insert). Edge functions: btb-public v3 (invoice_form / invoice_request / invoice_view, each checked against the private token), btb-booking-confirmation v1.5.0 ('Need a tax invoice? Fill in your invoice details' link in every confirmation email).
- 2026-11-23 — Edge function btb-booking-confirmation v1.4.0: packages (bookings sharing a group_booking_id) get ONE invoice-style email — each game with time, players and price, food/drink/extras, hire fees, total, deposit $35 per game, balance due on the day; sent by the first game only, all marked sent; calendar invite covers the whole package. Only confirmed bookings are emailed. Preview mode (service key only) returns the email without sending. Single-booking email unchanged.
- 2026-11-23 — game_bookings: new deposit_paid_at, deposit_ref, deposit_recorded_by. Backfilled deposit_method from how_paid where a deposit was paid but no method was stored.
- 2026-11-23 — Security hardening: public booking page (anon) may now only insert the fields it sends, with status confirmed/group_request/enquiry/waitlist/abandoned, source online, date not in the past, 1–80 players (blocks fake paid/completed bookings). Removed unused anon grants on games (insert/update) and waivers (select/update). Trigger-only functions no longer callable via the API; can_edit_task_config not callable by anon. Fixed search_path on 4 functions. New column game_bookings.time_tbc. Edge function btb-admin v27: every action needs a staff login (user_roles row); client-email push internal-only; email From locked to @mail.btbescaperooms.co.nz; create_staff_login validates role and removes the login if the role row fails. .cpanel.yml now only publishes web files (no .md/.pdf).
- 2026-11-22 — Migration task_hub_phase2_and_meetings: cl_issue_steps, cl_incidents, cl_hazards, cl_cashups, cal_events (public key sees only meeting date/time/attendees), cl_templates.remind_days, push_subscriptions.notify_tasks, my_staff_id(). Two starter safety checklists. New edge function btb-notify (logged-in staff only); cleanup-task-photos v2.0.0 (checklist photos 90 days, issue photos 1 year after fixed, reference/incident photos kept).
- 2026-11-22 — Task Hub Phase 1 tables (migration `checklists_phase1`): cl_areas, cl_templates, cl_items, cl_runs, cl_answers, cl_issues. Logged-in staff only (public key has no access); checklists/areas editable by admins/managers or staff ticked "can edit task templates"; owners-only checklists visible to owners only; only admins/managers can delete records. Starting data: 13 areas (every game + Upstairs reception + Conference room), Sherlock reset, Opening, and 3 maintenance jobs from the old General Tasks. task-photos storage bucket now logged-in staff only (was open to the public key). All 16 test timesheets deleted (Keren: "nothing is real for that yet").
- 2026-11-22 — `assigned_shifts`: the public key can now read ONLY staff_id, shift_date, start/end time and status, and only for taken (not open) shifts from yesterday on (new policy `assigned_shifts_anon_read_roster_times`; anon's table-wide grants removed first so notes/created_by/unclaim reasons stay hidden). Lets booking_widget.html see who is rostered on. Staff access unchanged.
- 2026-11-22 — `public_booking_slots` view now also returns play_location, gm_attends, dropoff_time and pickup_time (no names, venue or contact details), and the public key can read those 4 game_bookings columns. Used by booking_widget.html v1.7.43 to block hired-out games for the whole hire.
- 2026-11-22 — New column `vouchers.paid_at` (when a gift voucher was paid for; set by pos.html v1.9.13). The 2 vouchers already paid were given their issue date. reports.html v1.0.15 uses it to count voucher sales by date paid.
- 2026-11-22 — Grants fix (migration `lock_down_public_views_and_product_costs`). (1) The views the booking widget reads — `public_staff_can_reset`, `public_staff_free_times`, `public_staff_free_day_overrides` (and `public_staff_training`) — are now read-only: insert/update/delete were removed from anon and authenticated. The first three run as the view owner (bypassing RLS) and could be written through, so anyone with the public key could change or delete staff free times and can-reset ticks. SELECT kept, so the widget works exactly as before (checked on the live /test/ widget). `error_log_summary` is no longer readable by the public key. (2) `products`: the public key's access was removed completely. No public page reads products (POS and btb_app load them after login), and the 15 Aug column-only revoke of `purchase_price` hadn't worked because the table-level SELECT grant still covered it, so cost prices were publicly readable until now. Staff access unchanged. Supabase's advisor will still list the three views as "Security Definer View" — they're intentionally public read-only views; converting them is left for the security review.
- 2026-11-22 — Filled in `game_bookings.total_amount` on the 55 in-house bookings (28 cal.com, 27 walk-in; status confirmed/completed) that had no stored price, using the same price formula as POS (settings btb_games + btb_booking_config), $9,270 in total. All 41 of these that had payments had been paid exactly this price. POS and the calendar badges already showed these prices, so screens don't change; reports now count them (revenue, outstanding balances). Hire bookings and enquiry/waitlist/abandoned rows untouched.
- 2026-11-22 — `calcom-booking-intake` edge function v1.2.0 (deployed as version 8): new cal.com bookings now save their price (total_amount) using the same formula, so confirmation emails no longer say "Total: $0". If no price can be worked out (e.g. the "package-booking" event type), the booking is still saved without a total.
- 2026-08-24 — Game Wishlist feature (backing changes for game_wishlist_form.html + staff_portal.html's new Wishlist tab): added 'wishlist' as an allowed `clients.source` value; added a `game_wishlist_authenticated_all` RLS policy so staff (authenticated) can read/update `game_wishlist` (it previously had zero policies — not even staff could see it); added `public_submit_wishlist(...)` SECURITY DEFINER function (same safe find-or-create-client pattern as `public_find_client_id`/`public_create_client`) so anonymous customers can submit a wishlist request without any direct anon table access. No schema changes to `game_wishlist` itself — its existing columns (client_id, game_name, max_price, status, notes) already fit this use case.
- 2026-08-23 — btb-admin edge function (send_enquiry_template_email): fixed thread logging bug — client_interactions rows were only storing the template label in `content`, with `subject` and `from_email` left blank, so real reply text sent from clients.html/clients_mobile.html never showed in the thread view. Now stores the real subject, plain-text body, and from address. Deployed as edge function version 22.
- 2026-08-17 — Investigated "is Joolz's calendar availability working correctly" and found it wasn't:
  `staff_calendar_busy` had zero rows for her, ever, even though the sync ran successfully every 20
  minutes. Root cause: her real schedule is almost entirely recurring calendar events (Escape Room
  shifts, swim teaching, Sunday school, "Youth Joolz away"), and the sync function only ever handled
  one-off events — recurring (RRULE) events were detected and silently skipped by design. New table
  `staff_recurring_event_review` (staff_id, event_uid, fingerprint, summary, pattern_label,
  rrule_text, status pending/approved/ignored, decided_by, decided_at) added — RLS matches
  staff_availability (own rows, or admin/manager via is_admin_or_manager()). The
  `sync-calendar-availability` edge function was rewritten to actually expand RRULE patterns
  (DAILY/WEEKLY/MONTHLY/YEARLY, INTERVAL, BYDAY, BYMONTHDAY, UNTIL, COUNT, EXDATE, RECURRENCE-ID
  overrides for moved/cancelled single occurrences) into real dates — but only for patterns a human
  has approved via the new review table; unseen patterns are logged as pending and skipped until
  answered. Stale review rows are cleaned up automatically when an event disappears from the feed.
  Caught and fixed a DST bug during build: the NZ offset must be re-derived per individual occurrence
  date, not reused from the first one, or events would land an hour wrong after a daylight-saving
  change (NZDT starts 27 Sept 2026, inside the 60-day sync window right now). Confirmed working
  against Joolz's real feed — her ~25 recurring events came through correctly with clean plain-
  language descriptions (e.g. "Weekly on Wednesday, 9:30 am"). Staff-side review UI shipped in
  staff_portal.html v1.9.19; admin-side review/override UI in btb_app.html still to come.
  NOTE: the edge function currently has verbose `[sync-debug]` console.log lines left in
  deliberately for ongoing verification — remove once confirmed solid over a few real sync cycles.
- 2026-08-16 — Verification only, no schema change: re-checked live RLS policies, column grants,
  and triggers against `btb_security_review.md` Finding 12 and the "revised severity ranking"
  (Findings 0-4). Confirmed all of it is already closed — `user_roles` deny-all, `hours_requests`/
  `assigned_shifts` authenticated-only and role-scoped, `staff`/`timesheets` self-edit triggers
  blocking wage/role/approval tampering on your own row, `staff_availability`/
  `staff_recurring_blocks` row-scoped. Closed via RLS + triggers, not the edge-function move the
  review originally proposed — decided not to do that rework, no live vulnerability remains. Full
  writeup in `btb_security_review.md`'s 16 Aug addendum.
- 2026-08-16 — New trigger `trg_sync_client_status_on_booking_complete` (function
  `sync_client_status_on_booking_complete`, SECURITY DEFINER) on `game_bookings`: when a booking's
  `status` changes to `completed` for the first time (fires from either btb_app.html's calendar
  toggle or control_room.html's "Save & Complete Session" — both write to the same column), the
  linked client's `clients.status` is auto-set to `complete`. If the booking is later toggled back
  off `completed`, the client's status reverts to `incomplete_booking`. Bookings with no linked
  client (`client_id` is null) are skipped. Tested end-to-end both directions on live data.
- 2026-08-15 — Closed 6 tables that were fully open to the public anon key (no login required):
  `products`, `quick_sales`, `staff_shifts`, `staff_recurring_availability`, `waivers`, and 10
  task-hub tables (`daily_task_categories`, `daily_task_instances`, `general_task_instances`,
  `general_task_tags`, `general_task_templates`, `task_checklist_types`,
  `task_instance_responses`, `task_instances`, `task_template_fields`, `task_templates`) plus
  `personal_tasks`. Also revoked anon's column-level read access to `products.purchase_price`
  (cost price). The existing `staff.can_edit_task_templates` checkbox now actually enforces
  template/category/tag edit access at the database level (previously UI-only). Full details in
  `btb_security_review.md` — Findings 17–22.

## Push notification foundation (manifest.json, sw.js, icon-*.png, apple-touch-icon.png, icon-maskable-512.png)
- sw.js v1.0.1 — 2026-10-06 — notificationclick now matches against the tapped notification's own target URL (e.g. clients_mobile.html for a client-email alert) instead of always re-focusing an already-open staff_portal.html tab regardless of which notification was tapped. Previously a client-email notification would silently just bring staff_portal.html to the front if that tab was already open, instead of navigating to clients_mobile.html.
- v1.1.0 — 2026-08-08 — App-wide PWA: manifest.json now covers the whole suite (name "Beyond the Box Staff", start_url btb_app.html) instead of just Staff Portal. All 12 staff-reachable pages (btb_app, staff_portal, control_room, pos, reports, clients, client_profile, clients_mobile, task_hub, waiver, booking_widget, gift_voucher_request) now link the manifest/icon/theme-color tags and register the service worker, so the whole app installs as one unit. Replaced the placeholder icon set with the teal "BtB" design (icon-192, icon-512, icon-maskable-512, apple-touch-icon all regenerated to match). Generated a brand-new VAPID key pair — the old public key baked into staff_portal.html had no matching private key saved anywhere, so push could never have worked; old push_subscriptions rows (signed under the orphaned key) were cleared. Added the actual send_help_push action to the btb-admin edge function (previously nothing sent a push when a help alert fired, even though the phone-side subscribe/receive code existed) and wired triggerHelp() in btb_app.html to call it. MANUAL STEP STILL NEEDED: VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be added as secrets in the Supabase dashboard before this works end-to-end — Claude has no tool access to set secrets.
- v1.0.0 — 2026-07-30 — New: PWA manifest + service worker + placeholder "BtB" teal icon set. Lets staff_portal.html be "Added to Home Screen" (required on iPhone for background push) and lays the groundwork for phone push notifications on help alerts. No behaviour change yet — staff_portal.html doesn't register for push until the next step.

## game_wishlist_form.html
- v1.1.1 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for customers and no customer details are sent. Nothing existing was changed or removed.
- v1.1.0 — 2026-08-29 — Intro text, field labels, and field hints changed from muted grey to white for better readability outdoors (trade show use). Section titles ("The game" / "Your details") were left as-is (still teal). Removed "e.g." example placeholder text from all inputs since the field labels already say what's needed.
- v1.0.1 — 2026-08-24 — Replaced realistic-looking placeholder text ("Sarah Robinson" / "021 123 4567" / "sarah@example.com") with generic placeholders.
- v1.0.0 — 2026-08-24 — Initial release: new standalone customer-facing form (same visual pattern as gift_voucher_request.html) where a customer names a secondhand game they want, an optional max price, and their contact details. Submits via the new public_submit_wishlist RPC, which finds-or-creates their client record and inserts a game_wishlist row. Supports optional ?name=&phone=&email= URL prefill, used by the new "Add to game wishlist" link on booking cards in btb_app.html.

## btb_app.css
- 2026-08-30 — Suite-wide mobile viewport fix: body and the product-detail bottom sheet now use 100dvh instead of 100vh so they don't get clipped behind the browser's address bar on phones; product-detail sheet also gets safe-area-inset-bottom padding for the iPhone home-indicator area. (Bumped btb_app.html's cache-busting query string to ?v=16.4.40 in the same commit.)
- Tracked via the `?v=` cache-busting query string on btb_app.html's stylesheet link, not an internal BUILD_VERSION (plain CSS has nowhere to put one) — bump that query string every time this file changes
- v16.4.28 — 2026-08-24 — Added `.prod-detail-overlay`/`.prod-detail-card`/`.prod-detail-close` styles for the new product detail popup in the Products settings panel (slides up from the bottom, same pattern as pos.html's quick-sale overlay).
- v16.4.21 — 2026-08-15 — .pay-badge: removed margin-bottom and added white-space:nowrap now that it sits inline next to the ⋯ button instead of stacked in the left column.
- v16.4.20 — 2026-08-15 — Increased .booking-game font-size (13px→15px). Added .pay-badge / .pay-badge.paid / .pay-badge.owing for the new booking card payment status badge.
- v16.4.19 — 2026-08-10 — Added text-align:center to .nav-btn so wrapped two-line labels (e.g. "Task Hub") centre correctly under their icon.
- v16.4.18 — 2026-08-10 — Added .qb-btn.icon-only (compact icon-only quick-book buttons) and hover/disabled styles for the new booking-card actions menu.
- v16.4.6 — 2026-08-03 — Added .time-group-wrapper / .time-group-label styles for the new same-time booking grouping, then thickened the connecting line (4px→8px) and enlarged the shared time label (13px→17px, bold) for better readability

## btb_app.html
- v16.6.15 — 2026-12-14 — 'Plugs & cameras' in the profile menu (admins and managers) opens the new smart_devices.html page.
- v16.6.14 — 2026-12-14 — Settings > Public pages & inbox has Front Desk and Escape Room Portable links.
- v16.6.13 — 2026-12-12 — A booking whose total is $0 (e.g. fully paid by a voucher) shows as Paid on the calendar instead of the normal game price as owing.
- v16.6.12 — 2026-12-11 — The front desk login only sees the New booking form: Quick book from the front desk shows the form on its own (calendar covered), Cancel goes back to the front desk, and opening the app any other way goes to the front desk.
- v16.6.11 — 2026-12-11 — 'Front desk' in the profile menu (owners, managers and logins with the front desk ticked). The front desk login goes straight to the front desk screen when it opens the app. Staff Portal (profile menu and Settings card) only shows for logins with Staff Portal ticked.
- v16.6.10 — 2026-12-11 — Front desk Quick book: ?quick=<game>&time=HH:MM&from=front_desk opens the New booking form with the game, day (?date=) and time filled in, shows a 'Back to the front desk' button, and goes back to the front desk after saving.
- v16.6.9 — 2026-12-07 — Settings › Logins & Roles card now opens Staff Portal › Staff › Logins & access (moved there in staff_portal v2.2.0). Old panel code left in place, unused.
- v16.6.8 — 2026-12-07 — Package form (and New booking form): "Deposit to ask for ($)" + "Deposit paid?" — set how much deposit the customer is asked for (blank = standard $35 per game, 0 = none); it only counts as paid when you pick how it was paid. A package keeps its whole deposit on its first game (others $0). Package form: start time now sits under the date; the list of games with start times only shows for "One after the other".
- v16.6.5 — 2026-12-07 — Game icon can be an uploaded picture (Settings > Games & activities > tap icon > Upload a picture instead): shrunk to 128px PNG in game-photos storage; shown emoji-sized everywhere via btb_icon.js.
- v16.6.4 — 2026-12-07 — Settings > Games & activities: tap a game's emoji to change it (list of choices or type/paste any emoji). Gregg in the Box set to 🤖.
- v16.6.3 — 2026-12-07 — Players boxes (New booking, Change game / split) get big − / + buttons via new btb_stepper.js; package form − / + buttons bigger (btb_app.css).
- v16.6.2 — 2026-12-07 — Walk-in with a name but no phone/email now adds a name-only client and links it (was left with no client). No database change.
- v16.6.1 — 2026-12-07 — Walk-in / new booking form now asks what the online form asks: same occasion list; birthday person's name + age, hen/stag name, company name, school + age group; escape room experience; played before + which game. Saved to the same booking fields; Birthday auto-tagged. No database change.
- v16.6.0 — 2026-12-07 — New 'Change game / split rooms' in a booking's ⋮ menu (in-house). Change game: new game, same time/players, total recalculated (editable). Split into 2 rooms: this booking keeps room 1, a new linked booking (same group_booking_id, so POS shows one bill) is made for room 2 with its own game, players, start time and total; deposit/payments stay on room 1. Clash check; a staff note records the change. No database change.
- v16.5.9 — 2026-12-07 — Booking cards: room status as short tags under the player line — red 'Not reset' / green '✓ Reset', and red 'Not set up' / green '✓ Set up' on the room's next game today for rooms with a Task Hub set-up checklist (tap red to open the checklist; hover for details). Long 'Room not reset since…' banner removed. Part-paid bookings show '✓ $35 paid' under the '$… owing' badge. No database change.
- v16.5.8 — 2026-12-04 — Room reset warning fix: a reset ticked while a game was still on no longer counts as that game's reset.
- v16.5.7 — 2026-11-29 — Settings > Website > Website wording (owners/managers): every heading, paragraph, button and label on the website, grouped by section (tap to open). Boxes start with the website's current words (read from new-site/site-text.json); ↺ Original puts a box back; an empty box also means the original. Only changed words are saved, in Booking Config (siteText). Tokens {town} {phone} {email} {address} {deposit}.
- v16.5.6 — 2026-11-29 — Website photos: a row of thumbnails for each spot — the original plus every photo uploaded there (kept in Booking Config sitePhotoLibrary). Tap a thumbnail to show it on the website, e.g. for a promotion, then tap Original to go back. ✕ takes a photo off the list (asks first; the file stays in storage). The separate "Go back to original" button is replaced by the Original thumbnail.
- v16.5.5 — 2026-11-29 — Website photos: upload fixed. Storage refused the upload because it asked to replace an existing file (only adding is allowed for website photos); photos now always upload as a new file.
- v16.5.4 — 2026-11-29 — Settings > Website > Website photos (owners/managers): upload a new logo, big top picture, VR chairs photo, "A proper brain buzz" photo and board games picture for the website. Photos are shrunk in the browser and stored in the public site-photos storage; the address is saved in Booking Config (sitePhotos). "Go back to original" switches the website back to its built-in photo (the upload stays in storage). Room photos stay in Room pages.
- v16.5.3 — 2026-11-29 — Settings > Games > Add activity: Type (Escape room / VR / Cafe) first, then a Price list with the same choices as the game cards (own price $ per person / per session / per person per hour / set on each booking, or a shared preset) and a $ box, so a new game is fully priced in one go. Asks for a name and a price if missing.
- v16.5.2 — 2026-11-29 — Settings > Games: each game card has its name in a teal header bar (clearer separation); Delete asks "Are you sure you want to delete <game>?" and warns how many bookings use it (suggests turning it Off instead); each game can have its OWN price — $ per person, $ per session, $ per person per hour, or Set on each booking (e.g. VR Trailer) — instead of a shared pricing preset (saved in the booking config as gameOwnPrice; booking page, POS and website already read each game's price).
- v16.5.1 — 2026-11-29 — Settings > Website > Business details: phone, email, address, how to find us, map link, Facebook/Instagram, school & public holiday hours and a note under the hours. Saved in the booking config (already readable by the public website, so no new database rule). Admins and managers only. For the new website.
- v16.5.0 — 2026-11-28 — Gamemaster Own can only read their own bookings/clients (new database rule), so the clash check and the 'Room not reset' chip now use the booking times list (staff_booking_slots, no customer details). New logins start with Staff Portal + Control Room ticked (Gamemaster Own also Clients). Control Room in the profile menu follows its tick. Refused settings saves now say so (only admin/manager can change settings). If the role can't be looked up you're treated as Gamemaster Own (was Gamemaster).
- v16.4.99 — 2026-11-28 — Room reset chip counts any reset of the room finished after the previous game started (Task Hub room board / sent-back resets now clear the red chip); login renewed before Supabase requests if it has run out, and a 401 'JWT expired' is renewed and retried once (no more lost saves); Create login: login email auto-fills firstname@btbescaperooms.co.nz, Personal email box, links to an existing Staff Portal record with the same name instead of making a duplicate.
- v16.4.98 — 2026-11-28 — Settings: Email templates moved into Initial Setup; new purple Finance group with Reports, Invoices and Receipts (group shows when you can see any of them). Top row is now Staff Portal, Control Room, Errors.
- v16.4.97 — 2026-11-28 — btb_app.html?date=…&booking=<id> opens that booking once it has loaded (time-request notifications and emails now link straight to it).
- v16.4.96 — 2026-11-28 — "Ask for a time today" requests show on the calendar (light blue, ⏰ TIME REQUEST) with Accept / Suggest a time / Decline buttons on the card. Accept checks the room is free, confirms and emails the confirmation; Suggest emails another time (request stays open); Decline cancels and emails the customer. No email given → you're told to text/call them.
- v16.4.95 — 2026-11-27 — Settings top cards: Staff Portal is back (v16.4.94 took it off by mistake — Keren meant Task Hub), and Task Hub is taken off because it is already a tab in the header. Nothing else changed.
- v16.4.94 — 2026-11-27 — Settings tidied: the top buttons are now cards, 3 in a row like the POS group (Reports, Task Hub, Control Room, and for admins/managers Invoices, Receipts, Email templates, Errors). Staff Portal and Clients taken off the top buttons as Keren asked (both are still in the header). New pink "Website" group (admins/managers) with Reviews, Room pages, FAQs and Check booking slots, moved out of the top buttons. btb_app.css v16.4.94. Nothing else removed.
- v16.4.93 — 2026-11-27 — Settings has a "Website rooms" button (admins/managers) that opens the new site_rooms.html. Nothing removed.
- v16.4.92 — 2026-11-27 — Error log fixes: opening the app with no internet (or while Supabase is down) no longer signs you out — the background login check only signs out if Supabase says the login is bad (401/403). Renewing the login while Supabase is down (5xx) now waits a minute and tries again, like a dropped connection (26 Nov outage signed people out). Nothing removed.
- v16.4.91 — 2026-11-27 — Settings has a "Website FAQs" button (admins/managers) that opens the new site_faqs.html. Nothing removed.
- v16.4.90 — 2026-11-27 — Settings has a "Website reviews" button (admins/managers) that opens the new site_reviews.html. Nothing removed.
- v16.4.89 — 2026-11-26 — Settings has a "Check booking slots" button (admins/managers) that opens the booking page's Slot checker (needs booking_widget v1.7.58). Nothing removed.
- v16.4.88 — 2026-11-26 — New booking heading now shows the day the booking will be saved on, e.g. "New booking — Sat 28 Nov" (green "(today)", or red "(past date!)"), and updates if you tap another day. Grey sample text (Sarah Robinson, 021 123 4567, etc.) removed from the New booking and New package forms. Today's booking cards show a "▶ Run game" button from 30 minutes before the start until the game ends (or is marked done), opening that game in Control Room. Nothing removed.
- v16.4.87 — 2026-11-26 — The red "Room not reset" chip now matches Control Room: it also checks the room's last game on an earlier day (up to 60 days back, only since that room's reset checklist was set up) and shows on future games as well as today's, naming the day if it was another day. A room "sent back" as not reset in Task Hub shows on that room's next game. The green "Room ready" chip still shows on today's games only. Nothing removed.
- v16.4.86 — 2026-11-26 — Tapping the red "owing" badge on a booking, package or hire card opens POS on that booking with Ready to pay open (POS needs v1.9.18 for the pop-up to open by itself). Opening a booking's details now scrolls them onto the screen. The "Room not reset" chip and staff notes now run the full width of the card instead of the left half. Nothing removed.
- v16.4.85 — 2026-11-24 — The "Heads up: this overlaps…" check now also counts booking requests (waiting for a GM), so a walk-in can't be booked on top of one without a warning. Ticking a GM on a booking request now asks, then accepts it properly — confirms it, puts that person on the roster and emails the customer — instead of leaving it stuck as a request. The Trusted opener button now shows an error and switches back if the save is refused (before, it could look on when it wasn't saved). Nothing removed.
- v16.4.84 — 2026-11-23 — Login fixes from the error log: opening the BtB app after logging in on Task Hub/Invoices/Receipts no longer crashes and signs you out (missing page permissions are fetched first); a short internet drop while renewing the login no longer signs you out (retries in 1 minute). Nothing removed.
- v16.4.83 — 2026-11-23 — Calendar shows requested bookings with a purple "🙋 REQUEST — finding a GM" badge and dashed purple border. Nothing removed.
- v16.4.82 — 2026-11-23 — Profile menu (tap your initial, top right) now opens (it was placed off-screen inside the transformed header; it now moves to the page body when opened). Staff Portal quick button shows for every login; the staff portal itself still hides admin/owner-only parts. Nothing removed.
- v16.4.81 — 2026-11-23 — Settings > Booking Configuration: new "Casual shift overrun" minutes field (default 60, 0 = off) used by the booking page. Nothing removed.
- v16.4.80 — 2026-11-23 — Settings: new 🧾 Receipts button next to Invoices (admins and managers, which includes Keren and Joolz) opens receipt_capture.html. Nothing removed. CSS unchanged (still ?v=16.4.79).
- v16.4.79 — 2026-11-23 — At-BtB packages show as one PACKAGE card (header with customer, total, owing, package ⋯ menu; games inside). CSS ?v=16.4.79.
- v16.4.78 — 2026-11-23 — ⋯ > Confirmation email: preview + Send (works with 'don't send' ticked; can re-send).
- v16.4.77 — 2026-11-23 — Removed the logged-out first load (no more red 401 console errors on startup).
- v16.4.76 — 2026-11-23 — Invoice item in booking ⋯ menu; Settings Invoices button with count; package 'Pay by invoice' → Make the invoice button. CSS ?v=16.4.76.
- v16.4.75 — 2026-11-23 — Package form: food, drink & extras hidden until 'Add food, drink or extras' is ticked (unticking with items asks, then removes them); bigger up/down arrows kept together with the time. CSS ?v=16.4.75.
- v16.4.74 — 2026-11-23 — Package form: a typed price (e.g. café space hire $50) stays fixed when players change and stays visible with a 'fixed' tag when prices are hidden; clearing it returns to per-person pricing. CSS ?v=16.4.74.
- v16.4.73 — 2026-11-23 — Package form: 'With above' on each game in 'One after the other' starts it at the same time as the game above (e.g. 3 rooms together then everyone into the café); next game starts when the longest in the group ends, plus the gap. CSS ?v=16.4.73.
- v16.4.72 — 2026-11-23 — Package form: Book here / Hire out radios (Book here first); short game names; one start time with all-at-once or one-after-the-other (order + gap), times worked out; compact players stepper; price box sized for 0000.00; btb_app.css?v= bumped (browsers were keeping old styles).
- v16.4.71 — 2026-11-23 — Package form: radio buttons for hire / at BtB; compact rows with players − / +; prices hidden unless "Show / change prices" (dollar sign stays with its box); food & drink picked like POS (category buttons, tap item again for more, quantity − / + per line, "10 × Fizzy drink"), stock reduced by quantity; deposits taken on walk-in/package forms record method, date and who.
- v16.4.70 — 2026-11-23 — Package button: choose "Games going out (hire)" or "Here at BtB — rooms, VR, food & drink". At-BtB packages book several rooms/VR/café at their own times and players (price works itself out, can be typed over) plus food/drink picked from Products (stock taken off) or any other charge; one group invoice in POS. Hires can be saved "time not agreed yet" (new game_bookings.time_tbc) — card shows ⏰ CONFIRM TIME WITH CUSTOMER; set the time in Edit details. Calendar buttons shorter and on one line. Reset chip also shows rooms sent back as not reset in Task Hub. Settings: half width on big screens, quick buttons for Reports, Staff Portal, Task Hub, Control Room, Clients, Email templates and Errors (red unresolved count); duplicate Staff Portal / Control Room groups removed. Abandoned online checkouts no longer appear as bookings. btb_app.html?date=YYYY-MM-DD opens that day. Client email matching ignores capitals. Error logger also records handled errors and failure pop-ups.
- v16.4.69 — 2026-11-22 — Meetings/appointments on the calendar (attendees shown busy for online bookings, notified by phone). Today's booking cards show room reset status (not reset / ready). Nothing removed.
- v16.4.68 — 2026-11-22 — Clash warnings for a new booking, a reschedule and a hire package now all use one check that looks the day up in the database and compares the real time each booking ties up its game: game + reset for played-here bookings, drop-off to pick-up + reset for hires. Before it only checked "starts within 90 minutes" against bookings in the month on screen (so far-ahead reschedules and packages missed clashes), and the package check only looked for any booking of that game that day. Still a warning, never a block. Nothing removed.
- v16.4.67 — 2026-11-22 — Choosing Cancel booking or Reschedule from a booking's ⋯ menu now scrolls the page so the confirm box and its buttons are in the middle of the screen, instead of opening out of sight further down the card. Nothing removed.
- v16.4.66 — 2026-11-22 — Booking card changes (tags, GMs including hire GMs, notes, the done tick, no-show) now save only the field that changed, on top of the latest saved booking. Before, every one of these saves re-wrote tags, notes, GMs, status and no-show all together from the page's older copy, which could undo changes made on other pages — e.g. a session completed in Control Room went back to "confirmed" (and the client's status with it), or a GM assigned in the Staff Portal week view was removed. The done tick also no longer changes a booking that was cancelled/waitlisted elsewhere. Failed saves now show a message and reload the calendar instead of failing silently. Nothing removed.
- v16.4.65 — 2026-11-22 — Booking card ⋯ menu (normal and hire cards) now stays fully on screen: it opens upwards when the booking is near the bottom of the screen, and if it can't fit either way it scrolls inside itself. Before, the lower options were cut off and you had to expand the booking first to reach them. Nothing removed.
- v16.4.64 — 2026-11-22 — New in-house walk-in bookings now save their price (total_amount) when they're made, using the same price formula as POS and the booking widget. Confirming a waitlist request also saves its price (only if it doesn't already have one). Before this, these bookings had no stored total, so the confirmation email said "Total: $0" and reports counted them as $0. Hire bookings unchanged. Nothing removed.
- v16.4.63 — 2026-11-22 — Hire cards can be edited: menu > Edit details & prices lets you change each game's price, GM fee, travel fee, venue, drop-off/pick-up and add any custom extra charges (label + amount, stored in game_bookings.hire_extras on the first booking of the package). The hire package form also accepts extra charges. Card shows a price breakdown and one total.
- v16.4.62 — 2026-11-22 — Hire bookings display as ONE clearly marked "HIRED OUT" card on the calendar. A hire package of several games is a single card: each game keeps its colour chip with its price, while customer, venue, phone, GM, drop-off/pick-up, notes and the total/owing badge appear once. Replaces the "1 player · walkin" line. Card actions: call, email, go to POS, cancel this hire (marks every game in the package cancelled). Hire bookings never fall back to in-house pricing when no total is stored.
- v16.4.61 — 2026-11-22 — Hire package can be started from a client: opened via ?book_client=<id>&package=1 from the clients pages, with the client's name/phone/email pre-filled and the package linked to that client record.
- v16.4.60 — 2026-11-22 — Hire package builder. New "Hire package" button on the calendar: tick several hireable games, set date, venue, GM and fee, drop-off/pick-up and travel in one form. Saves one booking per game sharing a group_booking_id, so POS shows them as one combined invoice. Travel, GM fee and deposit sit on the first game's row so totals aren't double counted.
- v16.4.59 — 2026-11-22 — Hire bookings: optional game master fee (when a GM goes), drop-off and pick-up options (we do it / customer does it, with optional times), total = hire price + GM fee + travel fee. No-GM hires are now labelled "No GM — they run it themselves". New game_bookings columns: gm_fee, dropoff_method, dropoff_time, pickup_method, pickup_time.
- v16.4.58 — 2026-11-22 — Hire-out games. Games can be flagged "Can be hired out" in Settings > Games & Activities, with a play-time range and a default hire price/period. The new-booking form lets staff choose Played here or Hired out (venue address, venue phone, GM goes or drop-off, hire price, travel fee); a hire with a GM going requires an assigned staff member. Hire fields stored on game_bookings (play_location, venue_address, venue_contact_phone, travel_fee, gm_attends, total_amount) and games (hireable, hire_price, hire_period_hours, play_time_min, play_time_max).
- v16.4.57 — 2026-11-16 — Settings > Errors now shows the staff member's name (instead of just "Signed-in staff") on each error's details, looked up from the staff list. If the name can't be found it still says "Signed-in staff". Nothing existing was changed or removed.
- v16.4.56 — 2026-11-16 — Error logging + new Settings > Errors screen. Uncaught errors and failed background tasks on this page are now saved to the Supabase `error_logs` table (page name, build version, time, device; max 20 per page load, duplicates skipped, browser-extension noise ignored). New "Errors" row in Settings (admin and manager only; the database enforces this too) lists the last 14 days grouped by problem, with count, last seen, details, and a Mark resolved button plus a Show resolved tick. Also adds `btbLogError()` for logging known trouble spots. Nothing existing was changed or removed.
- v16.4.55 — 2026-11-10 — Settings page boxes: a small line of text under the name — "settings" under POS and Booking & Enquiry, "open" under Staff Portal and Control Room (the two that open another page). "Bookings & Enquiries" renamed "Booking & Enquiry" (singular). Initial Setup, Links and About unchanged. Look-only change; nothing else touched.
- v16.4.54 — 2026-11-10 — Top menu row (POS, Waiver, Calendar, Clients, Task Hub, Settings) made more compact so it fits a phone screen without scrolling sideways to reach Settings: the green POS and purple Waiver boxes are shorter (no longer stretched to the full row height), with smaller side gaps and less padding around the POS label. Look-only change (inline styles in the nav markup); no other changes. Task Hub left as is.
- v16.4.53 — 2026-11-03 — Settings > Games & Activities: added a grey tip (Win + . for emoji) next to the "Add activity" heading, and a pencil button on each activity to rename it. Renaming also updates the name on all existing bookings, vouchers and waivers for that activity (matched by game id).
- v16.4.52 — 2026-10-31 — Booking form can now be opened from a client profile (btb_app.html?book_client=<client id>): name, phone and email pre-filled, booking always linked to that client's profile, and a phone/email typed in for a client who had none is saved to their profile as well (existing profile details are never overwritten). Button on clients.html and clients_mobile.html still to come.
- v16.4.51 — 2026-10-06 — Settings > Links now has a "Client Inbox" card (clients_mobile.html) alongside the existing public-facing links, marked "Staff only" in its subtitle since the others on that card are public pages.
- v16.4.50 — 2026-09-27 — Quick-book popup's 🔗 button now opens a small modal (customer name + email, Send button) and emails the locked booking link directly to the customer via the send_enquiry_template_email edge function, rather than just copying it to the clipboard. Email is a styled HTML template with a "Complete your booking" button and the raw link as a fallback. A "or just copy the link instead" option remains inside the modal for when staff wants to text/WhatsApp it instead.
- v16.4.49 — 2026-09-27 — Quick-book popup: added an "Any other time" row (time picker + Walk in / 🔗 Link buttons) always shown alongside the official slot list — covers days with no slot times configured at all (previously a dead end) and lets staff book or send a link for a time outside the official list even when slots exist. Popup title now shows the actual selected calendar date (e.g. "Tue 14 Oct") instead of hardcoded "today" when browsing a different day.
- v16.4.48 — 2026-09-27 — Quick-book popup (tap a game icon on the calendar for the selected day) now has a 🔗 button next to each open time slot that copies a booking_widget.html link locked to that exact game/date/time, to send straight to a customer. Paired with booking_widget.html v1.7.35.
- v16.4.47 — 2026-09-01 — Waitlist cards now have a solid yellow background (was a subtle tint, too close to normal game colours) and the "WAITLIST" badge sits on its own line below the game name instead of running inline and wrapping awkwardly.
- v16.4.46 — 2026-09-01 — Waitlist requests submitted from booking_widget.html (customer clicks "🔔 Notify me" on a full slot) now show on the calendar with an amber dashed border and a "WAITLIST" badge, instead of being invisible. Booking actions menu gets two new options for these: "Confirm booking" (turns it into a real confirmed booking) and "Remove from waitlist" (soft-deletes it, same underlying pattern as Cancel booking).
- v16.4.45 — 2026-08-31 — Fixed Settings → Booking Tags / Booking Statuses / POS Categories showing stale hardcoded placeholder data (e.g. "VIP"/"Allergy" tags that Keren had already deleted) instead of the real saved data, every time the page loaded. Cause: `loadSettings()` only ran once, before login, using anon access — which RLS deliberately doesn't allow to see `btb_tags`/`btb_statuses`/`btb_pos_categories` — so the app silently fell back to old placeholder defaults baked into the code and never corrected itself afterwards. Removed the hardcoded defaults (screens now show "Still loading…" briefly instead of fake data) and `loadSettings()` is now re-run with the real login token right after sign-in/session-restore, same pattern already used for Shift Times/Games/Staff/Bookings. Also applied the same fix to `loadProducts()` — anon RLS on `products` only returns active=true rows, so any inactive/archived products were missing from Quick Sale and booking-payment product pickers until the Products settings screen was opened once; now reloaded with the real token right after login too. Investigated pos.html and staff_portal.html for the same settings-timing pattern — both already reload settings post-login correctly, no fix needed there.
- v16.4.44 — 2026-08-31 — Settings → Products screen redesigned as a 5-button menu (Add product, Export CSV, Import CSV, Replace entire inventory, Search products) instead of showing everything at once. Export CSV downloads immediately and shows a confirmation message under the buttons; the other four open their own screen with a Back link to the menu. Screen resets to the menu each time Products is opened.
- v16.4.43 — 2026-08-31 — Add Product: the More details fields added in v16.4.42 are now actually read and saved by addProduct() (sub_name, cost_new_range, description, players_min/max, age_recommendation, image_url, favourite, trade_show), and cleared/collapsed after a successful add.
- v16.4.42 — 2026-08-31 — Add Product form: added collapsible "More details" panel (closed by default) with sub_name, cost_new_range, description, players_min, players_max, age_recommendation, image_url, favourite, and trade_show fields. HTML only in this version — addProduct() does not read or save them yet.
- v16.4.41 — 2026-08-31 — Fixed the profile avatar dropdown (top-right icon) getting clipped/cut off — it was position:absolute inside .app, which has overflow:hidden for the rounded corners. Menu now uses position:fixed with its position calculated from the avatar button's on-screen location when opened, so it always shows in full regardless of scroll position or screen size.
- v16.4.40 — 2026-08-30 — Suite-wide mobile viewport fix in shared btb_app.css (also used by clients_mobile.html) — body and the product-detail bottom sheet now use 100dvh instead of 100vh so they don't get clipped behind the browser's address bar on phones; product-detail sheet also gets safe-area-inset-bottom padding for the iPhone home-indicator area.
- v16.4.39 — 2026-08-30 — Timezone consistency fixes: product Created/Updated dates and the products CSV export filename now use NZ-anchored dates (Pacific/Auckland) instead of the device's local timezone/UTC, matching the pattern used elsewhere in the app.
- v16.4.38 — 2026-08-30 — Settings → Products detail editor gained a "💲 Variable price (ask each time)" checkbox, backed by new products.variable_price column. Used by pos.html's Product Sale grid to prompt for a price at sale time instead of using the saved sell_price (for items like single-piece board game pieces).
- v16.4.37 — 2026-08-29 — Settings → Links now has a "Game Wishlist" card (opens game_wishlist_form.html in a new tab), matching the existing Booking Widget/Gift Voucher/Reports cards.
- v16.4.36 — 2026-08-28 — Products panel: trade_show added to CSV export and both import paths (Import add-only and Replace entire inventory, which share the same parser code) — the Trade Show flag now round-trips through CSV like every other product column. Note: CSVs exported before this version won't have a trade_show column; re-importing those older files will just default the flag to off for those rows, the same way any other missing column would.
- v16.4.35 — 2026-08-28 — Products panel: added the Trade Show toggle (🎪) — this already existed in pos.html's Manage Products screen but was missing from btb_app.html. Now on each product row in Settings → Products (next to the On/Off toggle) and as a checkbox in the product detail popup next to Favourite. Not yet added to CSV export/import columns. Also restored the "Trade Show" tile on the POS home screen, which had disappeared — the feature and tagged products were always intact; only the saved tile list in Supabase (settings key btb_pos_categories) was missing the entry. Fixed via direct database update, not a code change.
- v16.4.34 — 2026-08-28 — Products panel: product detail popup layout — Category label and its dropdown now sit on one line instead of stacked. Sell price/Purchase price paired side by side, RRP/Cost new range paired side by side (matching the existing Players min/max layout). Field label text darkened from light grey to a darker grey (#4b5563) throughout the popup for better readability.
- v16.4.33 — 2026-08-28 — Products panel: the product detail popup (Settings → Products → tap a product) is now a fully editable form instead of read-only text. Name, category, sub_name, sell price, purchase price, RRP, cost new range, favourite, players min/max, age recommendation, description, notes, and image URL can all be edited and saved together with one "Save changes" button. Stock keeps its existing separate Save button, unchanged. Active is left read-only in this popup (still changed via the On/Off toggle in the product list) to avoid two controls doing the same job. Linked game ID, Created, Updated, and Product ID remain read-only since they're system/reference values.
- v16.4.32 — 2026-08-28 — Products panel: added a search box above the category tabs (Settings → Products) that filters the product list live as you type, matching against name, sub_name, and notes (case-insensitive). Works together with the existing category tab filter — both apply at once.
- v16.4.31 — 2026-08-24 — Products panel: added a "Track stock" control for items like escape rooms & VR that don't have physical stock. Previously the only way to mark something as not-stock-tracked was to know to leave the Stock qty field blank when adding it — several existing products (all 6 Escape Room items, all 4 VR items) had instead ended up with `stock_qty = 0`, which displayed as "Stock: 0" and read exactly like "out of stock" even though these are unlimited items. Add Product form now has a "Track" checkbox (on by default) next to Stock qty — unticking it saves the product as not-tracked instead of 0. The product detail popup got a matching Track stock checkbox + qty field + Save button, so any *existing* product can be switched between tracked/not-tracked or have its count corrected on the spot, without SQL or a CSV re-import. (The 10 existing Escape Room/VR products were fixed via a CSV export → blank the stock_qty cells → Replace entire inventory re-import, rather than a one-off SQL statement.)
- v16.4.30 — 2026-08-24 — (added directly via GitHub, backfilled here) Added "Add to game wishlist" to each booking card's ⋯ menu — opens game_wishlist_form.html in a new tab, prefilled with the customer's name/phone/email from that booking.
- v16.4.29 — 2026-08-24 — Products CSV panel: split into two clearly separated options. "Import CSV (add only)" keeps the previous behaviour exactly — adds every row in the file as a new product, never deletes anything. New "Replace entire inventory" (red, marked as destructive) is for when the file is a full export of the whole product list: it inserts all the new rows first, and only deletes the products that existed before that run *if the insert fully succeeds* — matched by a `created_at` cutoff timestamp rather than an id list, so it works cleanly no matter how large the table gets. Shows a confirm dialog with old-count vs new-count before touching anything, and if the insert fails, nothing is deleted at all. If the insert succeeds but the delete step fails for some reason, both old and new products are left in place with a clear message rather than silently losing data.
- v16.4.28 — 2026-08-24 — Trade-show prep for the Products settings panel (Settings → Products): (1) CSV export now writes all 18 relevant `products` columns instead of just 8 — added favourite, game_id, sub_name, cost_new_range, description, players_min, players_max, age_recommendation, image_url. `id` is included in the export for reference but is deliberately never read back in on import, since import always inserts new rows — reusing an existing id would clash with the original product. (2) CSV import updated to match, reading/writing the same new columns. (3) "Add product" and the CSV import/export block moved above the product list so they're the first thing you see. (4) Tapping any product row (not the On/Off toggle or delete button) now opens a bottom-sheet popup showing every stored field for that product, including its photo if it has one.
- v16.4.27 — 2026-08-22 — Added "Go to POS" to each booking card's ⋯ menu: opens pos.html in a new tab, landing straight on the Bookings view there with that booking pre-selected via ?date=...&booking=..., ready to take payment.
- v16.4.26 — 2026-08-22 — Added "Open in Control Room" to each booking card's ⋯ menu: opens control_room.html in a new tab pre-loaded to that exact booking (via ?date=...&booking=... deep link), so staff no longer have to find the right date/booking there manually.
- - v16.4.25 — 2026-08-22 — Bugfix: payment badge showed nothing at all (not even "owing") on bookings whose total_amount had never been saved to the row — e.g. bookings synced from cal.com, or added via the calendar's quick walk-in form — even when they'd been paid in full through POS. getPaymentStatus now falls back to calculating the price from the game + player count (same formula pos.html already uses for its own "Paid" badge) whenever total_amount is missing, instead of bailing out. loadBookings now also maps players_booked onto the local booking object so this fallback has the player count to work with.
- v16.4.24 — 2026-08-15 — Bugfix: payment badge showed "owing" on bookings that were actually fully paid, because it only summed payments[] and missed deposits taken via the walk-in form/POS (tracked separately in deposit_paid+deposit_amount). getPaymentStatus now matches pos.html's own "collected" formula (deposit + payments[], excluding pending invoices). loadBookings now also maps deposit_amount/deposit_paid onto the local booking object (previously not carried over from Supabase at all).
- v16.4.23 — 2026-08-15 — Cleaned up console noise: loadBookings and loadTraining now check the response is an array before processing, instead of throwing when the expected pre-login 401 (staff/game_bookings/staff_game_training have no anon SELECT by design) came back. No behaviour change — data still reloads correctly right after login.
- v16.4.22 — 2026-08-15 — Bugfix: the new payment badge (v16.4.20) crashed the whole booking list on load — b.payments comes back from Supabase as a JSON string (double-encoded inside the jsonb column) rather than an array, so .reduce() threw. getPaymentStatus now JSON.parses it safely before summing.
- v16.4.21 — 2026-08-15 — Moved the payment badge (Paid/$X owing) from under the customer name to sit directly left of the ⋯ actions button, top-right of the card.
- v16.4.20 — 2026-08-15 — Booking cards: moved Expand/Collapse into the ⋯ actions menu (removed the separate "Expand ▼/Collapse ▲" bar; clicking the card's left side still toggles it open/closed). Added a Paid/$X owing payment badge next to the customer name, calculated from total_amount vs sum of the payments array. Game name in the card title is now abbreviated ("Gregg in the Box"→"Gregg", "Saving Christmas"→"Christmas") via a small lookup table, and its font size was increased slightly (13px→15px).
- v16.4.19 — 2026-08-10 — Fixed nav bar labels (e.g. "Task Hub") not centering under their icon when the label wraps to two lines. Fixed the new booking actions (⋯) dropdown getting clipped by the card's rounded-corner overflow:hidden when the booking was collapsed — now positioned fixed to the viewport from the button's location, so it always shows in full.
- v16.4.18 — 2026-08-10 — Quick-book row is now icon-only (name on hover) so it fits on one line. Removed the "🎂 Mention: ..." birthday upsell banner from booking cards entirely. Added a ⋯ actions menu to each booking card: Call (opens phone dialer), Email (opens device mail app), Reschedule (inline date/time picker, same 90-min overlap warning as the walk-in form but lets you book over it anyway), Cancel booking (inline confirm with a checkbox to optionally send a cancellation email via Resend, logged against the client's record). Also added client_id to the locally-loaded booking objects so cancellation emails log correctly.
- v16.4.17 — 2026-08-09 — (previously undocumented) Fixed Android text-size-adjust bug — the installed (standalone) PWA rendered noticeably larger/zoomed compared to a normal browser tab, cutting off content on the right. Added text-size-adjust:100% in btb_app.css to disable it.
- v16.4.16 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page — as the app's start page — can be installed to a phone home screen along with the rest of the suite. triggerHelp() now also calls the new send_help_push action on btb-admin right after logging the help_alerts row, so raising a help alert actually sends a push notification to subscribed staff phones (previously nothing did, despite the receiving side existing).
- v16.4.15 — 2026-08-08 — Fixed calendar coming up empty on a fresh login (not a restored session) — doLogin() was reloading shift times, games, and staff with the real staff token but never bookings, so game_bookings (anon has no SELECT access, INSERT-only) stayed empty until a manual refresh. Added the missing loadBookings() call, matching what the restored-session path already did. Also removed an accidental duplicate loadShiftTimes() call in the same block.
- v16.4.14 — 2026-08-08 — Fixed misread of prior request — thickened the time-group connector line to 4px (double the original 2px), not thinner.
- v16.4.13 — 2026-08-08 — Thinned the time-group connector line (added in v16.4.12) from 2px to 1px.
- v16.4.12 — 2026-08-08 — Day-view Events calendar: when 2+ games share the same time slot, each game card now has a short horizontal teal connector line linking it to the group's vertical line on the left, centred on the card's vertical middle (works even when a card expands/collapses).
- v16.4.11 — 2026-08-08 — Moved the profile avatar button inline with the "BtB APP" title (absolute-positioned top-right) instead of its own row below, so it no longer adds extra height to the header. Shrunk avatar slightly (34px→30px) to sit cleanly alongside the title text.
- v16.4.10 — 2026-08-07 — Fixed bug where the calendar always came up empty on first login and needed a manual refresh — bookings weren't being reloaded with the real staff token like shift times/games/staff already were (the anon-key connection used before login has no read access to game_bookings). Also replaced the plain "Name · Sign out" header badge with an initials avatar + dropdown menu (Staff Portal, Control Room, Booking Widget, Gift Voucher, Sign out).
- v16.4.9 — 2026-08-06 — Page Text panel's Board Game Cafe section is now a freely-orderable list (add/delete/move-up-down) of title/body lines instead of 3 fixed fields, matching booking_widget.html v1.7.20. Pricing line's amount stays auto-calculated but its title can be renamed and moved.
- v16.4.8 — 2026-08-06 — New "Page Text" settings panel (admin only) lets staff edit the booking widget's category circle titles/tooltips, Board Game Cafe "How it works" text, and VR Casual card text — previously hardcoded, now saved to settings.btb_booking_text. Also added an optional per-game "Info tooltip" field (games.tooltip) shown as an "i" icon on that game's card in the booking widget.
- v16.4.7 — 2026-08-03 — New booking (walk-in) form now has an email field and links to a real client record (find-or-create by email/phone, same pattern as enquiries.html) instead of only capturing name/phone as free text. Also added a "Don't send confirmation email" checkbox, wired to game_bookings.skip_confirmation_email.
- v16.4.6 — 2026-08-03 — Booking list: same-time bookings now group under one shared time label with a thicker connecting line, instead of repeating the time on every card. Also added a `?v=16.4.6` cache-busting query string to the btb_app.css link (btb_app.css wasn't versioned before, so CSS edits could silently be served from browser cache even after a fresh deploy). Bump this `?v=` number whenever btb_app.css changes.
- v16.4.5 — 2026-08-02 — Docs only: added a warning comment above saveGames() flagging that the game list is dual-written to the games table and settings.btb_games, and both must be kept in sync by any future code that edits games. No behaviour change.
- v16.4.4 — 2026-07-30 — Finding 13 fix: deleteProduct, toggleProdActive, triggerHelp and dismissHelp no longer silently ignore failed database saves; optimistic UI changes revert and show an alert if the save fails
- v16.4.3 — 2026-07-29 — Code quality: replaced two hardcoded "300 seconds" timer warning thresholds with a single named constant (TIMER_WARNING_THRESHOLD_SEC); no behaviour change
- v16.4.2 — 2026-07-29 — Security fix: escaped customer/staff free-text fields (name, phone, email, occasion, special-person name/age, previous game, notes) before inserting into innerHTML, closing a stored-XSS risk in booking cards and the timer banner
- v16.4.1 — 2026-07-28 — Seeded from repo (no changelog note found in code at this version)

## staff_portal.html
- v2.6.2 — 2026-12-14 — 'Send a copy to me' tick under Ask them first (Create shift and Roster editor).
- v2.6.1 — 2026-12-14 — Ask them first in Create shift shows that person's shifts from today up to the shift's day (the same list they see in the email). Note boxes say they're for the person to read before they answer.
- v2.6.0 — 2026-12-14 — Shift offers: when creating a shift (or in the Roster editor), pick a person and tick 'Ask them first' (optional note). The shift shows as '❓ Offered to …' with their answer, not as their shift, until they say YES (they answer from the email or on their Home page under 'Shifts offered to you'). Owners get a 'Shift offers answered' tile and box, and tapping an offered shift gives Ask again with a note, Offer to someone else, Post as open shift or Delete. New 'Offered' filter. Needs SQL 2026-12-14_shift_offers.sql and 2026-12-14_shift_offers_trigger.sql (both applied) and the shift-offer edge function.
- v2.5.2 — 2026-12-10 — Roster shift cards with a single spot get the same phone tidy-up as v2.5.1: Unassign on the same line as the person's name, no green 'Assigned' tag, and an amber 'Not yet assigned' warning when the spot is empty. No database change.
- v2.5.1 — 2026-12-10 — Roster shifts with several spots on a phone: Unassign sits on the same line as the person's name, the green 'Assigned' tag is gone, an empty spot shows an amber 'Not yet assigned' warning, and the 'x of y filled' badge turns amber when a spot is empty. No database change.
- v2.5.0 — 2026-12-08 — My profile: new 'Phone calendar' box with private calendar links for the phone's own Calendar app — 'My games' (bookings you're GM for) for everyone, 'All bookings' for owners. Copy link, Add to iPhone, setup steps, and 'Make new links' if a link is shared by mistake. Needs SQL 2026-12-08_calendar_feeds.sql and the booking-calendar-feed edge function.
- v2.4.3 — 2026-12-07 — My Week: everyone has their own colour (Keren purple, Joolz blue as before; others each get their own); group requests and booking requests show in request orange (with a 'Request' key). New 'Resend availability email (updated)' for owners on My Week — tick who gets it, preview, send (needs weekly-availability-email v1.2.0).
- v2.4.2 — 2026-12-07 — Requests stand out in orange like the calendar: Roster days with a group or booking request get an orange outline and ⚠ on the day heading; the folded line turns orange and leads with '1 group request to confirm'; new 'Waiting for you' box at the top of the Roster lists group requests (rooms, people) with 'Open in BtB App' (btb_app.html?date=…&booking=…); Home gets a 'Group requests to confirm' tile for owners/admins. Legend has 'Request waiting for you'.
- v2.4.1 — 2026-12-07 — Group booking requests (status group_request, rooms 'To be assigned') show as '👥 Group request — not confirmed yet' on the Roster, My Week and Home instead of looking like a game with no GM, and no longer count as needing a game master (Needs cover, Roster badge).
- v2.4.0 — 2026-12-07 — Add staff member now makes the login too (username from first name; login email name@btbescaperooms.co.nz; temporary password shown to pass on; role, job type, pay rate, hire date, personal email, phone); adds an owners' to-do in Task Hub to set up the email forwarding. Separate 'Create a new login' card removed from Logins & access. Job type Contractor added. Example text that looked like real details removed. My profile shows the username instead of the login email; staff can fill in their own birthday once. My hours: their own pay rate (no $25 stand-in), pay summary folded away by default, automatic overtime removed (not required by NZ law unless the agreement says so), NZ public holidays incl. Hawke's Bay Anniversary paid at time-and-a-half with a day-in-lieu note (Mondayised days flagged to check). CSV export has a public_holiday column and time-and-a-half pay on those days. Cash-up added to the page ticks. Needs SQL: birthday-once rule + cash_up ticks for admin/manager logins.
- v2.3.0 — 2026-12-07 — New 'My documents' page (Me menu, everyone): staff manual, contracts and other documents — a file (private 'staff-documents' storage, up to 20 MB) or a link (e.g. Google Doc), for everyone or for one person; 'I've read and understood this' recorded per version with the date; Home tile and menu badge for documents to read. Owners: add, edit, replace the file, archive/bring back, delete for good, see who has and hasn't read each one, and 'Ask to read again' (new version, earlier reads kept); staff get a phone alert for new documents. Needs SQL: staff_documents, staff_document_reads, my_staff_id(), storage bucket staff-documents with owner-only upload.
- v2.2.0 — 2026-12-07 — Owners always see every page. New Staff › Logins & access (admins only): 'Who sees what' grid — tick which Staff Portal pages each login sees (Home and My profile always on; Roster/Timesheets/Staff only for Manager/Admin logins; untouched logins get the usual for their role); each login's role and BtB page ticks; Create a new login (same as BtB App › Settings › Logins & Roles: same starting pages, same link-to-existing-staff rule). Ticks are stored in the login's allowed_tabs (sp_custom + sp_* keys) — no database change. Role and page ticks are re-read each time the portal opens. Opening staff_portal.html#logins goes straight there.
- v2.1.0 — 2026-12-07 — Roster: each day's bookings fold into a one-line summary (e.g. '3 bookings · 1 needs a GM'); tap a day to open it, or 'Show all bookings' (remembered on that device). Timesheets: owners/managers can Void a timesheet with a reason (kept, shown greyed, not paid, left out of approvals and export; Undo void available) or Delete for good (confirm first). Paid time is worked out on the database from the person's rostered shift that day: paid from the later of shift start and clock-in, to the earlier of shift end and clock-out, to the exact minute; no shift = clocked time. Time after the shift end is 'extra' — staff are asked why when they clock out, owners get a phone alert, and an owner/manager chooses Pay or Don't pay (staff get told). 'Manual Hours' replaced by an owners/managers-only 'Override paid hours'. CSV export now has clocked and paid times and extra time. Home shows an 'Extra time' tile. Needs sql/2026-12-07_timesheets_void_and_paid_time.sql (Keren runs it before pushing).
- v2.0.0 — 2026-12-07 — Staff Portal overhaul (check 1 of 3). New look and a menu grouped into Me (Home, My week, My hours, My profile), Shop (Game wishlist) and Team (Roster, Timesheets, Staff), with a bottom bar on phones (Home, My week, My hours, More) and number badges for things waiting. Home now shows 'what needs you' tiles (owners/managers: bookings needing a GM in the next 7 days, booking requests, timesheets to approve, staff messages, shift claims/swaps; staff: next shift, open shifts), today's bookings with who is running them, your shifts and open shifts to take. 'Request More Hours' became a 'Message the managers' box on Home (owners get a phone alert; managers reply and mark done from Home, the staff member gets the reply as an alert). My Training moved into My profile. Old Shifts tab moved into Roster > Shift list; Clock + Approve merged into Timesheets; Staff Training moved into Staff > Training. Removed for good (Keren's OK, 7 Dec): Usual Weekly Routine, Request Specific Time Off, Home 'My availability this week', the Staff panel's old Availability grid, 'Fine-tune individual slots', 'Recurring away blocks', the Roster's 'Old routine grid', and the duplicate timesheet list on the Clock tab — plus their code. No database changes; old availability data left untouched.
- v1.9.50 — 2026-12-07 — Game icons can be pictures (btb_icon.js).
- v1.9.49 — 2026-11-28 — My Week for Gamemaster Own adds other bookings (plain 'Booked' blocks) from the booking times list, since they can only read their own bookings now. Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). Role fallback is now Gamemaster Own.
- v1.9.48 — 2026-11-28 — Personal email box on My Profile and admin staff details (needs staff.personal_email column); Email relabelled Login email. Token refresh no longer signs out on network/server trouble; login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.9.47 — 2026-11-26 — Roster: each blue shift box and green free-time box now grows to hold the games that fall inside it, shown with start and finish times (e.g. "3:00–4:00 PM Saving Christmas" inside "Free 10:00 AM–7:30 PM"). A game inside both goes in the shift. A game that doesn't fit inside any of that person's boxes shows underneath in red ("⚠ … — outside free time/shift"). Tapping the box heading works as before. Nothing removed.
- v1.9.46 — 2026-11-24 — Roster "Needs cover" now treats a GM going out with a hire as away from drop-off to pick-up. Nothing removed.
- v1.9.45 — 2026-11-24 — Tapping a name on a booking REQUEST in My Week or the Roster (incl. a new shift with "make them the GM") now asks, then accepts the request properly — confirms it, gives them a shift and emails the customer — instead of just ticking a GM and leaving it stuck as a request. "Accept for" lists people trained for that game first, shows anyone else as "(not trained)", and asks before accepting for them. Claiming an open shift that someone has just taken now says "Sorry — someone has just taken this shift" instead of looking claimed. Nothing removed.
- v1.9.44 — 2026-11-23 — Step 6 tidy-up, HIDDEN only (nothing deleted, all code and data kept): Home "My availability this week" card (old routine), Staff panel's old Availability grid + "Fine-tune individual slots" + "Recurring away blocks" (replaced by a note pointing to My Week/Roster), and Roster's "Old routine grid" button.
- v1.9.43 — 2026-11-23 — Booking requests: Home shows "🙋 Booking requests" to anyone asked (Accept / Decline; first to accept gets a shift, becomes GM, customer gets their confirmation). Owners see all waiting requests, who was asked and answers, answer-by time, and can accept for anyone. Roster shows requests and offers "accept for them". Nothing removed.
- v1.9.42 — 2026-11-23 — New Roster tab (admins/managers): whole week on a computer, one day at a time on a phone. Shows each person's free times (green, owners only for now) and shifts (blue), each day's bookings (red = no GM) and open shifts, and a 'Needs cover' list naming who is free or on shift and trained for each booking with no GM. Tap green or '+ shift' to give a shift (confirmed straight away, phone notification); tap a shift to change, unassign or delete it; can make someone the GM in the same step. Old Morning/Midday/Evening grid kept behind 'Old routine grid'. Hours rostered this month unchanged. Nothing removed.
- v1.9.41 — 2026-11-23 — Casual My Week shows only the bookings they are running plus other bookings during their own shifts (grey); bookings outside their shifts are hidden. Nothing removed.
- v1.9.40 — 2026-11-23 — My Week for everyone: casual staff see their own week only — add/change/remove their own free times (usual week or one date), confirm their week, see their own shifts (blue band), their own bookings, and other bookings as plain grey "Booked" blocks (no customer details, can't change GMs). Owners now see every active staff member (not just calendar-mode) and the selected person's shifts. Booking page not changed — casual free times are not used for bookings yet. Nothing removed.
- v1.9.39 — 2026-11-23 — Phone layout: ☰ menu opens over the page and closes after choosing; compact header; Shifts admin stacks; timesheet/clock tables scroll sideways.
- v1.9.38 — 2026-11-22 — My Week shows BtB meetings; "Jobs & problems" notification setting.
- v1.9.37 — 2026-11-22 — Timesheets: approvals, queries, admin time edits, "approve direct" and staff notes now check they really saved and show an error if not (before they could fail silently and still look approved). A session left clocked in from an earlier day now shows "Still clocked in from…" with a "Fix finish time" button, and staff can put in the real finish time (before it was invisible and couldn't be closed), and you can't clock in again on top of it. Clock-out before clock-in (negative hours) is refused. Timesheet CSV export shows clock times in NZ time (was UTC) and quotes staff names. Nothing removed.
- v1.9.36 — 2026-11-22 — Hired-out bookings show "🚚 HIRED OUT" with venue and drop-off/pick-up in the week rota and today's list.
- v1.9.35 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v1.9.34 — 2026-11-15 — My Week tab: the person buttons now show everyone who uses free times (all active calendar-mode staff), not just owners. NEW "Confirm your free times" box above the grid: each person confirms their own free times for the next two weeks (stage "following" = 8–14 days ahead, "next" = 1–7 days ahead) with a "Confirm my week" button; status for everyone is shown (Not confirmed yet / Agreed … please confirm again now it's next week / ✓ Confirmed / Changed since confirmed). A confirmation only compares free times — bookings changing don't undo it. Saved in staff_week_confirmations (created 2026-11-15). Free-time and override policies changed so owners can read and edit everyone's (not only owners').
- v1.9.33 — 2026-11-11 — Staff Training grid: added a per-game "Can reset" tick under each person's status (admin/manager only; the database also only lets admins/managers change it). Saves to the new staff_game_training.can_reset column. Existing training statuses and tap-to-cycle behaviour unchanged. Booking page does not use it yet.
- v1.9.32 — 2026-11-10 — Hid the "Usual Weekly Routine" and "Request Specific Time Off" menu buttons, now that My Week replaces them (no staff were using them yet). Nothing was deleted: the screens and their code are still in the file and the database is untouched; removing style="display:none" from the two buttons brings them back. The "New events found on your calendar" review panel (calendar-mode staff) moved from Usual Weekly Routine into the bottom of the My Week tab and loads when My Week opens. No database changes.
- v1.9.31 — 2026-11-09 — My Week tab: NEW free times. Green blocks show when the chosen owner is free. Tap an empty spot or a green block to add, change or remove a free time, for just that date or for every [weekday] (the usual week); a date that has been changed shows "changed" under its heading and can be reset to the usual week. Saved in new tables staff_free_times and staff_free_day_overrides (owners only). Display only — the booking page does not use free times yet (step 4). Past days can't be changed.
- v1.9.30 — 2026-11-09 — My Week tab: the grid now starts at 9am instead of 8am, and the time column on the left is narrower. No other changes.
- v1.9.29 — 2026-11-09 — My Week tab: tapping a booking or calendar item now scrolls down to its details / GM options (the panel sits below the grid, which was off-screen on a phone), and the panel has a "Back to the week" button. Re-saving a GM does not scroll.
- v1.9.28 — 2026-11-09 — My Week tab: the time column (and the day/all-day label cells) now stay fixed on the left when scrolling sideways on a phone. NEW: tap a booking to assign or remove GMs — any active staff member, more than one allowed. Saves straight away to the booking's assigned_staff_ids (the same field the main app uses; only that field and updated_at are written). Calendar items are still view-only.
- v1.9.27 — 2026-11-09 — My Week tab: each day is now clearly divided (alternating column shading and stronger day lines), and Joolz's colour changed to a clearly different blue from Keren's purple. No other changes.
- v1.9.26 — 2026-11-09 — NEW "My Week" tab (owners only: staff with is_owner = true, i.e. Keren and Joolz), view-only. Mon–Sun week grid showing bookings (coloured by assigned GM, dashed = no GM yet, warning if a game's length isn't set) and the chosen owner's personal calendar items with titles (read from the private staff_calendar_busy_details table). Tap or hover a block for details. Nothing can be changed from this tab yet. Requires the is_owner column and staff_calendar_busy_details table (added 2026-11-09).
- v1.9.25 — 2026-10-06 — My Profile push notifications card now has two extra toggles, shown once a device has alerts turned on: "Client replies" (notify_client_reply) and "New / general emails" (notify_client_general), backed by new columns on push_subscriptions. Lets each staff member choose which kind of inbound client email pushes a phone notification to their device, separate from help alerts. Paired with a new send_client_email_push action in btb-admin and a call to it from btb-inbound-email, which classifies each inbound email as a reply (closes an open awaiting-reply item) or general before pushing.
- v1.9.24 — 2026-08-31 — New: admin can now add an extra staff slot to an existing shift after it's been created (single or multi-staff), via an "Add slot" button on the shift card in the Shifts tab. Previously staff count could only be set once, at creation. Adding a slot to a single (non-grouped) shift converts it into a multi-staff group on the fly. New slots don't inherit the repeating series (series_id left null) since it's ambiguous whether an added slot should repeat too.
- v1.9.23 — 2026-08-31 — Bug fix: Shifts tab (admin view) — the sticky "Create shift" card required scrolling through the entire "All shifts" list before its Create shift button became reachable. Card now has a capped height with its own internal scroll instead.
- v1.9.22 — 2026-08-30 — Suite-wide mobile viewport fix: nav/content-area/slide-in panel heights now use 100dvh instead of 100vh so they don't get clipped behind the browser's address bar on phones. Added safe-area-inset-bottom padding to the panel body and staff-detail modal so form fields/buttons aren't hidden under the iPhone home-indicator area.
- v1.9.21 — 2026-08-30 — Timezone consistency fix: "Sent"/"Added" date labels (help requests, waivers) now explicitly force Pacific/Auckland instead of relying on the device's local timezone.
- v1.9.20 — 2026-08-24 — Added a "Game Wishlist" tab (visible to all staff, not admin-only): lists customers watching for a specific secondhand game, pulled from game_wishlist joined with clients for contact info. Filterable by status (Watching/Found/Purchased/Cancelled) and searchable by game name, with Mark Found/Mark Purchased/Cancel buttons to progress each entry. Companion to the new game_wishlist_form.html and the "Add to game wishlist" link added to btb_app.html's booking card menu.
- v1.9.19 — 2026-08-17 — New: calendar-mode staff (currently Joolz) now see a "New events found on your calendar" panel on the Availability tab. Part of the new recurring-calendar-event review system (see Database section below) — recurring events synced from their personal calendar need a one-time yes/no (does this pattern mean they're unavailable for GM shifts?), answered here and remembered. Includes a bulk "Ignore all pending" button since a personal calendar can surface a lot of irrelevant recurring entries (birthdays, reminders) alongside real work-relevant ones.
- v1.9.17 — 2026-08-08 — Swapped in a new VAPID_PUBLIC_KEY. The previous one had no matching private key saved anywhere (confirmed — no secret existed), so push notifications could never have actually worked despite the subscribe UI/code being in place. Existing push_subscriptions rows (signed under the old, orphaned key) were cleared — staff need to re-toggle "Alerts" on once the new VAPID secrets are added in Supabase, to get a valid subscription under the new key.
- v1.9.16 — 2026-08-07 — Bug fix: clock in/out edit fields (timesheet detail popup, Clock tab grid, and "Log Missed Shift" form) were displaying and saving times using raw UTC digits / the device's own timezone instead of NZ time, causing edited times to be off by hours or a whole date. Added isoToNzDatetimeLocal()/nzDatetimeLocalToIso() helpers so every editable clock field reliably shows and saves Pacific/Auckland time regardless of device timezone; fmtDatetime() read-only display also now explicitly pins to Pacific/Auckland
- v1.9.15 — 2026-08-07 — Bug fix: timesheet detail popup's "Manual Hours" field now auto-recalculates whenever Clock in or Clock out is edited, so a stale hours value can no longer be saved unchanged after adjusting the times (was producing wildly wrong totals like "104.86h")
- v1.9.14 — 2026-08-07 — Bug fix: manually adding/editing a clock-out time (via the timesheet detail popup's "Update & Save Times" as admin, or the Clock tab's grid Save button) now correctly moves the record out of "clocked_in" status into "pending" instead of staying stuck showing "Clocked in" after the shift is actually finished; added auto-refresh so returning to the app after it's backgrounded (phone locked/app switched) re-pulls fresh data for the tab you're on
- v1.9.13 — 2026-08-03 — Bug fix: weekly-repeat shift date calculation now uses UTC-safe methods (setUTCDate instead of setDate) to avoid a timezone-related date-shift bug when creating repeating shifts; also cleaned up a stray merged line in the admin state variable declarations left over from a previous edit
- v1.9.12 — 2026-07-30 — New: push notification support for help alerts. "My Profile" tab now has a Notifications card where staff can turn on phone alerts (registers a service worker + push subscription tied to their staff_id). iPhone users see an "Add to Home Screen" banner first, since Apple requires the app be installed for background push to work. Doesn't send anything yet — sending is wired up in the next step.
- v1.9.11 — 2026-07-29 — Security fix (defense-in-depth): escaped recurring availability block label, game name in today's-bookings widget, and staff name/phone/email in the admin's own staff table value attributes
- v1.9.10 — 2026-07-29 — Security fix: escaped timesheet notes (admin/staff), hours-request messages, and staff name before inserting into innerHTML in the timesheet card, staff's own hours-request list, and admin's hours-request approval queue
- v1.9.9 — 2026-07-28 — Seeded from repo (no changelog note found in code at this version)

## pos.html
- v1.6.8 — 2026-08-27 — Fixed session getting stuck expired on tablets/phones: backgrounding the browser suspended the scheduled token-refresh timer, so staff could return to a dead token and see errors until a manual logout/login. Now rechecks and refreshes immediately on tab visibility/focus regain.
- v1.6.7 — 2026-08-27 — Trade Show view now colour-codes each card by its own category (VR purple, Book amber, Other grey, Food/Drink orange, Escape Room red, Boardgame keeps its unique per-game colour) instead of one flat colour, on both the Product Sale grid and Quick Sale.
- v1.6.6 — 2026-08-27 — Added a "Trade Show" tile/category: new `trade_show` boolean column on `products` (separate from the existing `favourite` flag), a 🎪 toggle in Manage Products to tag/untag items, and a "🎪 Trade Show" tab on both the Product Sale grid and Quick Sale that filters to only tagged items across all categories. Initial 8 items tagged: VR $10, VR $15, VR 6-for-5 special, Journal, Journal 29 Revelation, both Boogie boards, Wooden puzzle.
- v1.6.5 — 2026-08-24 — Sold-out badge moved from an overlay on top of the product name/header to its own strip directly below the name/sub_name, so the name is always fully visible. Added a "Hide sold out" checkbox under the search box on both the Product Sale grid and Quick Sale — ticking it filters sold-out products out of the list entirely. The compact per-booking add-on picker is unchanged (still shows sold-out items greyed out with "Sold out" as the price, no hide toggle — less room there).
- v1.6.4 — 2026-08-24 — Out-of-stock products (tracked, stock_qty=0) now show a "Sold out" badge and grey out everywhere products are picked in POS: the main Product Sale grid, Quick Sale, and the per-booking add-on picker. Tapping a sold-out item now asks "Add anyway?" instead of silently adding it — never blocks outright, so staff can still override for edge cases, but it's no longer possible to sell/add something out of stock by accident. New shared `isSoldOut()` / `stockGuardOK()` helpers used by all three add-to-cart/booking functions (addToProdSaleCart, addToQSCart, addProductToBooking).
- v1.6.3 — 2026-08-22 — Added jumpToBookingFromURL(): arriving via a ?booking=<id>&date=<yyyy-mm-dd> link (from btb_app.html's new "Go to POS" booking menu button) now skips the home screen and opens straight into the Bookings view with that booking pre-selected and its payment panel showing.
- v1.6.2 — 2026-08-19 — Re-applied voucher name search (see v1.6.1 note below — the original push got overwritten by a concurrent commit before it could be pulled back down). "Use voucher" checkout panel: live search by buyer or recipient name as well as exact code — type 2+ characters, matching active vouchers appear below (code, value, who it's for/from), tap to apply. Added: a visible error message if the search request fails (previously failed silently, which is what caused the original version to appear broken).- v1.6.1 — 2026-08-17 — Product Sale and Quick Sale grids now auto-adjust column count based on available screen width (CSS grid auto-fill/minmax) instead of a fixed 2 columns. Stays at 2 columns on narrow/touchscreen widths, grows to 3-4 on wider desktop browser windows. Product Sale grid capped at max-width:760px so column count doesn't keep growing on very wide monitors.
- v1.6.0 — 2026-08-17 — Product card redesign: Product Sale and Quick Sale grids now show a colour-block card (name + sub_name in white text on a coloured header, thick matching border) instead of flat uniform-colour buttons. Boardgame products get a stable per-item colour (hashed from the product id, so it doesn't reshuffle on reload) plus a ⓘ info icon that opens a popup showing description/player count/age (new openGameInfo/closeGameInfo functions, reads the sub_name/cost_new_range/description/players_min/players_max/age_recommendation columns added to products earlier this session). Cards show cost_new_range + notes bottom-left, sell_price bottom-right. Non-boardgame categories keep their existing single colour but now use the same card shape.
- v1.5.0 — 2026-08-16 — Gift voucher flow: replaced the prompt()-based "Activate" flow with an inline panel matching the rest of POS (amount paid, how-paid dropdown, editable customer email + personal message, matching the "Issue new voucher" card's styling). Activating a voucher, or issuing one paid on the spot, can now email the customer their code — new send_voucher_email action added to btb-admin edge function (v20, Resend). Customer email auto-prefills from the linked client record for vouchers requested online via gift_voucher_request.html; for vouchers issued directly in POS there's a new optional email field on the issue form. Added an "Unpay" action on active vouchers (clears paid_amount/how_paid and reverts to Requested).
- v1.4.1 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app.
- v1.4.0 — 2026-08-06 — New: "Email receipt" button on the receipt display. Staff enters/confirms a customer email and sends a plain HTML receipt (game, add-ons, total, balance owing) via Resend, through the new send_pos_receipt_email action added to btb-admin (edge function v16). Manual only — no auto-send on sale completion, and no note/log saved yet.
- v1.3.5 — 2026-07-30 — Finding 13 fix: deleteProduct, toggleProdActive, toggleProdFavourite, addProductToBooking, completeProdSale and completeQuickSale stock updates no longer silently ignore failed database saves; optimistic UI changes now revert and show an alert (or a warning note appended to the sale message) if the save fails
- v1.3.4 — 2026-07-29 — Security fixes: escaped customer/voucher free-text fields before inserting into innerHTML (name, email, phone, voucher recipient/message/notes) to close stored-XSS risk; encoded voucher search term before building PostgREST filter URL
- v1.3.3 — 2026-07-28 — Fixed login screen briefly flashing on load when already logged in — now hidden synchronously as soon as a cached session is found, before the page paints

## enquiries.html
- v1.3.2 — 2026-07-28 — Seeded from repo (code comment found was for earlier v1.3.0: "new staff-entered enquiries now also log" — may not reflect v1.3.2 changes)

## reports.html
- v1.0.21 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down).
- v1.0.20 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once. Reports: if the role check can't reach the server, uses the role saved at login instead of signing out.
- v1.0.19 — 2026-11-24 — Booking requests still waiting for a GM, waitlist entries and group placeholders no longer count as revenue or bookings (same as cancelled/enquiry/abandoned). No-shows are now recognised by the no-show tick, so they don't show as owing. Nothing removed.
- v1.0.18 — 2026-11-23 — Deposits listed on the date received, with bank reference, when recorded.
- v1.0.17 — 2026-11-23 — Phone layout: menu is a slim icon bar that opens over the page and closes after choosing.
- v1.0.16 — 2026-11-22 — New "Today" button at the start of the date buttons: shows today's totals (today's bookings, plus shop sales and gift vouchers paid today, NZ time). "This month" is still the default when the page opens. Nothing removed.
- v1.0.15 — 2026-11-22 — Revenue Overview now includes gift voucher sales (counted by the date paid, cancelled vouchers left out): in the totals, weekly chart, payment-method chart, a new "Gift vouchers" slice in the split chart, and the transactions list. Payment Methods also lists voucher sales. A deposit ticked paid but with no amount saved now counts as the standard deposit (same rule as POS) instead of $0. Using a voucher on a booking already lowers that booking's total, so voucher money is not counted twice. Nothing removed.
- v1.0.14 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v1.0.13 — 2026-08-30 — Suite-wide mobile viewport fix: sidebar and app-wrap now use 100dvh instead of 100vh so they don't get clipped behind the browser's address bar on phones.
- v1.0.12 — 2026-08-30 — Fixed timezone bug in Vouchers report: Issued/Used dates (table + CSV export) were sliced straight off the raw UTC timestamp instead of converting to NZ local date, so vouchers issued/used during NZ mornings could show the previous day. Now uses the existing toNzDateStr() helper.
- v1.0.11 — 2026-08-28 — Merged Quick Sales into Revenue Overview: combined stat cards (total/collected/outstanding/avg across bookings + quick sales), weekly and payment-method charts now include quick sales, new "Bookings vs Shop sales" split chart, new combined transactions table. Removed standalone Quick Sales/Sales Summary nav item and panel. Moved Products Sold nav item up into the Revenue group.
- v1.0.10 — 2026-08-28 — Fixed timezone bug: quick_sales report query compared NZ local dates directly against UTC-stored sold_at timestamps, silently dropping sales made during NZ morning hours from "today"/date-range reports. Added nzLocalToUtcISO() helper (DST-aware) to convert local NZ date boundaries to correct UTC instants before querying.
- v1.0.9 — 2026-08-22 — Excluded 'abandoned' status bookings from all revenue/booking-count panels (were being counted as real bookings with $0 revenue, inflating counts and undercounting revenue-by-game). Added collapsible sidebar (toggle button in logo header, state saved to localStorage). Also backfilled 13 pre-existing bookings in Supabase that had a null total_amount (from before cal.com/walk-in bookings reliably saved a price).
- v1.0.8 — (undated, not logged at the time) — Fixed Android text-size-adjust bug: the installed (standalone) PWA rendered noticeably larger/zoomed compared to a normal browser tab, cutting off content on the right (Android font-boosting behaves differently in standalone mode). Added text-size-adjust:100% to disable it.
- v1.0.7 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app.
- v1.0.6 — 2026-08-02 — Renamed sidebar back-link label from "Staff App" to "BtB App" — too easily confused with Staff Portal
- v1.0.5 — 2026-08-02 — Bug fix: sidebar "back" link pointed at staff_app.html (a file that doesn't exist); now points to btb_app.html, same as every other app's back-link
- v1.0.4 — 2026-07-29 — Security fix: escaped game name, customer name, occasion, client email/phone, and voucher buyer name before inserting into innerHTML across the outstanding-balances, bookings, no-shows, customers, and vouchers report tables
- v1.0.3 — 2026-07-28 — Single sign-on (shared localStorage session key 'btb_staff_session') + fixed login screen briefly flashing on load when already logged in

## control_room.html
- v28 — 2026-12-07 — Game icons can be pictures (btb_icon.js).
- v27 — 2026-12-04 — Room reset warning fix: a reset ticked while a game was still on no longer counts as that game's reset.
- v26 — 2026-11-28 — NOT RESET check reads the room's previous game from the booking times list (works for Gamemaster Own). Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down).
- v25 — 2026-11-28 — NOT RESET warning clears when any reset of the room was finished after the previous game started (Task Hub room board resets). No sign-out on network/server trouble (refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v24 — 2026-11-26 — Opening Control Room on its own (not from a calendar link) now jumps straight to the logged-in game master's own game that's on now or next today; "← Change Session" still lets you pick another, and if you have no game today it shows the list as before. "Actual Players in Room" is now one small line ("Players in room − 8 +") as it's just a final check. Nothing removed.
- v23 — 2026-11-26 — The big NOT RESET warning now also checks the room's last game on an earlier day (e.g. Saturday's first game warns if Wednesday's reset was never done — only games since the reset checklist was set up count), and rooms 'sent back' as not reset on an earlier day. Top bar fits on a phone (title and links on top, session badge on its own line), and the badge shows 'Sat 28 Nov' instead of '2026-11-28'. Nothing removed.
- v22 — 2026-11-24 — All Timers reset/complete buttons now show an error if the save fails; timer saves that fail are written to the error log. Nothing removed.
- v21 — 2026-11-23 — NOT RESET warning also shows for rooms sent back as not reset in Task Hub, with the reason.
- v20 — 2026-11-22 — Reset hand-over sends a phone notification.
- v19 — 2026-11-22 — After "Save & Complete Session", if the room has a reset checklist, asks who's resetting it: "I'll reset it now" (opens the checklist in Task Hub), "Someone else" (a person or Anyone), or "Later". Opening a game whose room wasn't reset after the previous game shows a big red "NOT RESET" warning with a button to open the reset checklist. Never blocks the game or timer.
- v18 — 2026-11-22 — Back link to the main app now says "← BtB App" (was "Btb App"), same as every other page.
- v17 — 2026-11-22 — Hired-out bookings show "🚚 Hired out" and the venue instead of player counts in the booking list and game header.
- v16 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v15 — 2026-08-22 — Added deep-link support: control_room.html?date=YYYY-MM-DD&booking=<id> now auto-selects that booking and opens its dashboard on load, instead of leaving staff on the room/date picker screen. Powers the new "Open in Control Room" link in btb_app.html's booking ⋯ menu.
- v14 — 2026-08-22 — GM dashboard mobile UI reorder: combined the -1min/+1min timer buttons into a single stacked +/− button so the Reset button no longer runs off phone screens. New top-to-bottom field order: Name+Players Booked -> Front Desk & Intake Booking Notes -> Ask For Help button -> Game Timer -> Clues Given -> Gamemaster Log & Room Reset Notes -> Group Name for Photo / Time Taken -> Review Status -> Actual Players in Room -> Save & Complete Session. Removed the "Slot: --:--" line and "Booking Source" text from the header (redundant once name/players sit at top), and removed the "📝 Session Logging Details" section header/"In-Room Entry" badge (all fields underneath kept, just no longer under that heading).
- 2026-08-09 — Wired triggerHelpAlert() (the Control Room's own separate "Ask for Help" button/function) to call the new send_help_push action. This was missed in the earlier PWA/push rollout — only btb_app.html's triggerHelp() was wired up, so raising a help alert from Control Room specifically logged the alert but never sent a push notification.
- 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app. (This file has no internal BUILD_VERSION counter like the others — noting the change here without a version number.)
- v13 — 2026-08-02 — Fixed silent failure if live game settings can't load: previously fell back to a stale 3-game hardcoded list with no indication anything was wrong. Now shows a clear "having trouble loading" screen with a refresh button instead, matching gift_voucher_request.html / booking widget pattern
- v12 — 2026-07-29 — Code quality: replaced two hardcoded "300 seconds" timer warning thresholds with a single named constant (TIMER_WARNING_THRESHOLD_SEC, kept in sync with btb_app.html's copy); no behaviour change
- v11 — 2026-07-29 — Security fix: escaped game name and customer name before inserting into innerHTML in the All Timers panel and booking picker list, closing a stored-XSS risk
- v10 — 2026-07-28 — Single sign-on (shared localStorage session key 'btb_staff_session') + fixed login screen briefly flashing on load when already logged in

## new-site (public website — source in the btb-inspiring-openai repo)
- v2.0.8 — 2026-11-29 — All website wording (86 pieces: menu, headings, paragraphs, buttons, labels) can now be changed in BtB App > Settings > Website > Website wording (saved as bookingConfig.siteText). Original words are in new-site/site-text.json, which BtB App also reads. A blank box means the original words. Tokens {town} {phone} {email} {address} {deposit} work in every box. No visible change until wording is edited.
- v2.0.7 — 2026-11-29 — Logo, big top picture, VR chairs photo, "A proper brain buzz" photo and board games picture now come from BtB App > Settings > Website > Website photos (the one marked Showing); the built-in photos are used if none is chosen or the app can't be reached. No photo shows for the split second before the settings load, so an old photo never flashes up. Menu kept on one line on medium screens (smaller steps between 821 and 1550 px wide) and the logo no longer gets squashed.
- v2.0.6 — 2026-11-29 — Logo bigger and hangs down below the menu bar ("escaping out of the box"). Menu font bigger again. Town name in the rooms intro uses the menu font. "A proper brain buzz" list and extras bigger. Extras are clickable: VR chairs, "Escape in a box" (was "Grab a box"), Board games for sale, and new "We buy board games" (opens Contact us).
- v2.0.5 — 2026-11-29 — Fun font (Fredoka) for the menu and buttons; menu a bit bigger. Section heading words (e.g. "whole-room escape") now bright teal. Rooms intro bigger, town name bigger and teal, plus a link "scroll down for our excellent escape rooms in a box". Teal strip under the top picture: bigger, each item clickable (rooms, booking, Visit, Locally run, reviews), and a 5th item showing the Google rating (or "From $X per person" if no reviews). "Scroll to investigate" hint removed.
- v2.0.4 — 2026-11-29 — VR section: the "Message us" note now sits underneath both price boxes, so Casual and By the hour are side by side again.
- v2.0.3 — 2026-11-29 — VR section: the Casual price box now has a teal border. New note under the VR prices, "Not booking a full hour? Drop us a message…", with a Message us button (opens the contact card). The wording comes from BtB App Settings > Booking page text > Casual VR, the same text as on the booking page.
- v2.0.2 — 2026-11-29 — Several casual VR games (e.g. $10 and $15 rides): the website shows the lowest as "Casual from $10 per person, per ride".
- v2.0.1 — 2026-11-29 — VR "Casual" price now comes from Settings > Games: any active VR game that is not booked online and not hired out (e.g. "VR casual ride", $10 per person). VR Hour stays the "By the hour" price. Business details no longer needs a VR price.
- v2.0.0 — 2026-11-29 — The demo version is now THE website at /test/new-site/ (old main version and the fun version removed). Dark blue + teal look. "Preview site / main website down" banner removed; Google allowed in (noindex removed); share link and canonical point to btbescaperooms.co.nz. Everything that changes now comes from the BtB app: game times, players and prices (Settings > Games + pricing), opening hours (Booking Config), phone/email/address/map/Facebook/holiday hours/hours note/VR casual price (Website > Business details), rooms, reviews and FAQs (Website screens). FAQ answers and room stories can use {phone} {email} {address} {deposit}. Source for the demo (previously missing from GitHub) rebuilt and pushed to btb-inspiring-openai. Built for SITE_BASE=/test/new-site/, APP_BASE=/test/ — change at go-live (see that repo's README).

## site_rooms.html
- v1.0.2 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). (admin/manager/owner)
- v1.0.1 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.0.0 — 2026-11-27 — NEW page: the website's room pages (the "case file" that opens when you tap a room photo), edited here instead of in the website code. Per room: name, small line, story (paragraphs), tip, fact box (add/remove facts), Great for list, booking button (words + which game it opens) or a call-us button, main photo (upload, or use the website's own) and spoiler photos (upload several, captions, move left/right, take off the page). Photos are shrunk before upload and stored in the public 'site-photos' bucket; nothing is deleted from it. Page on/off switch. The website reads shown rooms via public_site_rooms() (sql/2026-11-27_site_rooms.sql, applied with Keren's OK). Admin / manager / owner only (enforced by the database). Nothing removed.

## site_faqs.html
- v1.0.2 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). (admin/manager/owner)
- v1.0.1 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.0.0 — 2026-11-27 — NEW page: the website's FAQs, edited here instead of in the website code. Add a question (question, answer, optional link words + address), Change, move Up/Down, Show/Hide switch, Delete (asks first). The website reads only shown ones, in this order, via public_site_faqs() (sql/2026-11-27_site_faqs.sql, applied with Keren's OK; started with the 11 FAQs already on the new site). Admin / manager / owner only (enforced by the database). Nothing removed.

## site_reviews.html
- v1.0.2 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). (admin/manager/owner)
- v1.0.1 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.0.0 — 2026-11-27 — NEW page: Google reviews for the website (copy-and-paste version). Paste a review from Google and it fills in name, stars, rough date (from "3 weeks ago"), room and words (your own reply is left out) for you to check and Save. Each review has a Show / Hide switch, a pin (first on the website), Change and Delete (asks first). The website shows only reviews switched to Show. Admin / manager / owner only (enforced by the database). Needs sql/2026-11-27_site_reviews.sql run first (new table site_reviews + public_site_reviews() for the website; starts with the 3 reviews already on the new site). Later: automatic import once Google approves Business Profile API access.

## booking_widget.html
- v1.8.0 — 2026-12-14 — The new look (was booking_widget_demo.html, v1.7.73-theme-demo) is now the one booking page, on Keren's choice. It gained everything it was missing from v1.7.73 to v1.7.78: picture game icons, everything a customer types saved on their client record, the 'Anything we should know?' box, the booking policy tick box (booking and group request), and the By game / By date fix. The app's Booking Widget, Check booking slots and send-a-link buttons now open the new look. The old look is kept as booking_widget_classic.html (not deleted); booking_widget_demo.html now just forwards to booking_widget.html (keeps ?embed=1, ?game= etc.). Website (live-site/assets/index-UCO9uSpO.js) loads /book/booking_widget.html.
- v1.7.77 — 2026-12-12 — Switching 'By game' / 'By date' and back no longer leaves the last game's dates on screen with no game picked (tapping next week there did nothing).
- v1.7.76 — 2026-12-07 — 'I've read and agree to the booking policy' tick box, with a 'Read the booking policy' drop-down (cancellation/deposit rules; fewer people: 3 minimum for one room, 4 per room for two or more), on the booking review screen and the group request form. Must be ticked to send.
- v1.7.73 — 2026-12-07 — Game icons can be pictures (btb_icon.js).
- v1.7.72 — 2026-12-07 — Error logger skips search-engine bots (Googlebot, Bingbot, GoogleOther, etc.), which were filling Settings > Errors with 'Failed to fetch' from crawling the page. Real visitors are still logged as before.
- v1.7.71 — 2026-11-29 — Player limits now come only from Settings > Games (Min/Max players); the old hidden gamePlayerLimits setting is no longer used (Gregg in the Box and The Cube could be booked for 8). No built-in prices any more: prices come only from the booking config, else the game's pricing preset, else 'Price on request' (was a hidden $35). Same change in booking_widget_demo.html (1.7.71-theme-demo).
- v1.7.70 — 2026-11-28 — Games booked by enquiry only (booking config enquiryOnlyGames; The Cube if that isn't set) show "✉️ The Cube is booked by enquiry" with an "Ask about The Cube" button instead of times (game page and By date). It opens the enquiry form for that game; the enquiry is saved against The Cube. Demo copy is 1.7.70-theme-demo.
- 1.7.69b-theme-demo (booking_widget_demo.html only) — 2026-11-28 — Fix: the new 'only our own site' line was outside its script tag, so it showed as text under the booking box and the box's height/scroll messages didn't reach the website.
- v1.7.69 — 2026-11-28 — Today's box no longer says the times "aren't bookable online" (the green times are). Today's possible start times now begin at opening time + 30 min (setup time; booking config openPrepMinutes, default 30). New "Ask for a time today" button + form (time, players, name, mobile, email, notes): saved as status time_request, owners get a phone notification + email (today-request function). Demo copy booking_widget_demo.html is 1.7.69-theme-demo.
- 1.7.68-theme-demo (booking_widget_demo.html only) — 2026-11-28 — The demo booking box now only sends its size/scroll messages to our own site (btbescaperooms.co.nz, btb-app.pages.dev, localhost), not to any page that embeds it. Demo website photos switched to WebP (about 1.5 MB down to 0.6 MB).
- v1.7.67 — 2026-11-28 — Customer lookup now uses one find-or-add step (public_get_client_id), so the page can no longer be used to test whether an email or phone belongs to a customer. Nothing visible changes. The database now also checks online booking prices (a mismatch adds a ⚠ note for staff, never blocks the customer) and caps bookings at 20 per customer per hour. Demo copy booking_widget_demo.html is 1.7.67-theme-demo with the same change.
- v1.7.66 — 2026-11-27 — A game whose max players is 50 or more is treated as "no top limit" and its card shows e.g. "3+" instead of "3–99". Used for VR Hour (now min 3, max 99 in Settings > Games — display only, VR doesn't count players when booking). Nothing removed.
- 1.7.65-theme-demo (booking_widget_demo.html, NEW FILE) — 2026-11-27 — Demo copy of v1.7.65 for Keren to look at; booking_widget.html itself is unchanged. New-website look (paper, forest green, teal, DM Serif Display / DM Sans) keeping the concert ticket; the ticket stub shows the room photo (photo from Settings > Games, or the website's photo if none uploaded). Categories with no games switched on are hidden, and games set inactive are hidden. ?game=g1 opens straight on that room's dates; ?embed=1 lets the website show it inside its Box office section (new-site/demo/). Email is asked first on the details step and checked as it's typed, with "Did you mean …@gmail.com?" for common typos. Also fixes the squashed gift voucher box. Bookings made on the demo are REAL bookings (same database). Nothing removed.
- v1.7.65 — 2026-11-27 — Today call-to-book box now says "Sherlock may be able to start any time between …" (was "can start"). Nothing removed.
- v1.7.64 — 2026-11-27 — A game can have a note shown above its times (booking config gameNotes). Used for the Mini Escape Room: "Mini escape rooms are easiest to book while we're open — just pop in, or call us on 022 053 7365." The "today" call-to-book box no longer offers a game later than its own last start time that day (so no Mini after 5pm). Mini Escape Room now has its own start times (setting, not code): Tue–Fri 10:30, 12:00, 1:30, 3:30pm; Sat 10:30, 12:00, 1:30, 3:00, 4:30pm. Nothing removed.
- v1.7.63 — 2026-11-27 — Times that have already started today are no longer shown (booking page and Slot checker). If a game has nothing left today it is left out (or just shows the call-to-book box if a game could still fit); VR/cafe say "No more times today." Nothing removed.
- v1.7.62 — 2026-11-27 — The "today" call-to-book box now shows on the escape room screens too, both when picking a date first and when picking a game first (v1.7.61 only showed it for VR and the cafe). Clearer wording for customers: "Still want to play today? Sherlock can start any time between 5:45pm and 6:30pm — these times aren't bookable online, so just call us on 022 053 7365 to book." Slot checker shows it as a label next to the game name. Nothing removed.
- v1.7.61 — 2026-11-27 — "Want to play tonight?" box above today's times: when someone trained is still free tonight, it shows the start times a game could still run (every 15 minutes, starting 30 minutes from now; room free incl. reset; finishing within the person's free time and by closing time), e.g. "any time between 5:45pm and 6:30pm", with "Call us on 022 053 7365". Only on today; disappears when nothing fits. The Slot checker shows the same window under each game. Nothing removed.
- v1.7.60 — 2026-11-27 — Any time starting within the call-to-book cutoff (3 hours, set in Settings) now always shows "Call us", even when a trusted opener is free (before, it stayed Available online if a trusted opener was free). If nobody could run it, it still shows Full. Nothing removed.
- v1.7.59 — 2026-11-26 — Request-only times: a time listed in the booking config's requestOnlyTimes (now Tue–Fri 8:00pm) is never a straight booking. If someone could run it, the customer can only Request it (owners and any free casuals are asked to accept); inside the request window (24h) it shows Call us; if nobody can run it, it stays Full. The Slot checker explains it. Nothing removed.
- v1.7.58 — 2026-11-26 — New staff Slot checker: booking_widget.html?check=1 (opened from the BtB app's Settings > "Check booking slots") lists the next 7 open days, every game and start time with the same status customers see (Available / Request / Call us / Full). Tap a time to see who is free for the whole game and why it shows that way; each day also lists its bookings and who is running them. Staff names show only when logged in to the BtB app on that device. Read-only — customers see no change. Nothing removed.
- v1.7.57 — 2026-11-26 — Backup for database outages. The settings load now gives up after 12 seconds (was the browser default, often a minute or more). The "We're having trouble loading" screen now has a short booking request form (name, phone/email, what, preferred date/time, players, notes; hidden spam trap). It posts to the new Cloudflare Pages Function functions/api/booking-fallback.js (btb-app.pages.dev/api/booking-fallback), which emails the request to the owners (incl. the BtB Gmail) and an "isn't confirmed yet" email to the customer, using Resend — no Supabase involved. If that fails too, the customer gets a pre-filled email link and the phone number. "Refresh page" is now "Try loading again". Nothing removed.
- v1.7.56 — 2026-11-24 — Prices show as $52.50 instead of $52.5 (game list, price breakdown). Nothing removed.
- v1.7.55 — 2026-11-24 — The date on the ticket stub now shows the chosen date (or today) instead of a fixed 27-Jul-26. Nothing removed.
- v1.7.54 — 2026-11-24 — Board Game Cafe now takes up to 5 bookings at the same time (setting cafeMaxTables in the booking config, default 5), and one staff member hosts all the cafe tables at once. The database double-booking check was updated to match. Nothing removed.
- v1.7.53 — 2026-11-24 — Staff marked inactive (people who have left) are never offered on the booking page. Needs sql/2026-11-24_public_staff_mode_active.sql to be run; until then it works exactly as before. Nothing removed.
- v1.7.52 — 2026-11-24 — A GM going out with a hire now counts as busy from drop-off to pick-up (it was only the game time), so they aren't offered for games here while they're away. Nothing removed.
- v1.7.51 — 2026-11-24 — Requests (waiting for a GM) and games already finished today are now loaded, so a request keeps holding its slot after the page is reloaded and today's finished games still count for resets. Slots where a casual could take a request no longer show Full by mistake (a no-GM booking was being counted twice). Just before saving, the page reloads the latest bookings and re-checks the slot. Nothing removed.
- v1.7.50 — 2026-11-23 — If the database's new double-booking check turns a booking away (someone took the room or game master moments earlier), the customer sees "Sorry — someone has just booked this time" and the times refresh, instead of a general error.
- v1.7.49 — 2026-11-23 — "🙋 Request" slots: nobody free or rostered for the whole game but a trained casual has marked themselves free, and the game is 24+ hours away (setting requestMinHoursAhead) — the customer books as normal, saved as status "requested", no deposit tick; confirmation screen says we are finding a game master. Within 24 hours the same situation shows "Call us". Requests hold the slot and use up one free person each. Nothing removed.
- v1.7.48 — 2026-11-23 — "Call us" when a rostered casual's shift covers the start of a game but ends before it finishes, by no more than the Casual shift overrun setting (default 60 min, 0 = off). Only applies when nobody is free for the whole game; no-GM bookings use these casuals up too. Nothing removed.
- v1.7.47 — 2026-11-23 — 'Invoice me' for every booking; private booking link token; invoice details button on the confirmation screen.
- v1.7.46 — 2026-11-23 — Voucher redeem result checked; if the code had already been used, it's logged in Settings > Errors with the booking id.
- v1.7.45 — 2026-11-22 — Staff in a BtB meeting count as busy.
- v1.7.44 — 2026-11-22 — Roster-mode staff count as available only if their shift covers the whole game, not just its start time. Together with the database change below, the roster now actually reaches this page — before it always got an empty roster, so only calendar-mode staff (Keren, Joolz) were ever offered. Nothing removed.
- v1.7.43 — 2026-11-22 — Hired-out games are blocked for the whole hire: from drop-off (or the start time) to pick-up (or start + the game's hire period), plus the reset. Before, a hire only blocked one game slot, so Gregg in the Box could be booked here while it was out at a venue. Self-run hires (no GM goes) no longer use up a staff member when working out free GMs, and hires are left out of the reset check. Nothing removed.
- v1.7.42 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for customers and no customer details are sent. Nothing existing was changed or removed.
- v1.7.41 — 2026-11-12 — Reset-aware availability. A GM is now only needed for the game itself, no longer held through the reset buffer. A game's reset only has to be done before the next booking of the SAME game that day, by the GM who ran it or anyone ticked "can reset" for that game (new public view public_staff_can_reset) who is free (My Week green time or on the roster) and not busy elsewhere. If nobody can cover a reset, the slot that would need it isn't offered; resets that were already uncoverable before a new booking don't block it. Bookings with no GM yet are still counted as using up one person each (now by game time only) and their own resets aren't checked. The room is still blocked for the same game during game + buffer (unchanged). If the can-reset list can't be loaded, the v1.7.40 rules are used instead.
- v1.7.40 — 2026-11-10 — Slot availability now uses the free times set in the staff portal's My Week tab. For calendar-mode staff (Keren, Joolz) a slot is only offered if they are free for the whole game; no free time set for that day = not free (this replaces the old "recurring away blocks" check while free times load OK; if they fail to load the widget falls back to the old rules). Calendar busy blocks still count. Also: a GM is now busy for any booking that overlaps (game length + the game's reset buffer, default 30 min), not just one starting at the same time; the same room can't be booked while another booking plus its buffer is still running (not for the shared Board Game Cafe) — this fixes the cal.com overlap bug (10:00 booking leaving the 10:30 Gregg in the Box slot open); and bookings with no GM assigned (e.g. cal.com) each use up one available person. Needs the new database views public_staff_free_times and public_staff_free_day_overrides (created 2026-11-10). Not yet done: "can reset" flag (another staff member covering the reset), movable items.
- v1.7.39 — 2026-11-08 — Choosing a game then a day no longer shows the days of the current week that have already gone (before, on a Saturday you'd see Mon–Fri full of "Past" slots). The week now starts from today, the week label starts from today, and "‹ Prev" is dimmed and stops at the current week. Later weeks and "Next ›" unchanged. Nothing removed.
- v1.7.38 — 2026-11-07 — Deposit wording made clear and matched to the confirmation email: "Your booking is made when you confirm. Please pay your $35 deposit as soon as you can." Card and cash ask the customer to call and arrange a time to pop in (open Sat 10am–2pm); bank transfer points to the details in the confirmation email. Price box heading is now "Please pay a $35 deposit" (fixes the missing space after the amount). New REQUIRED tick box on the review step ("I will pay the $35 deposit as soon as I can") — hidden when no deposit is due. Hint under the payment choices now "No payment is taken on this page." Thank-you screen wording updated. Nothing removed.
- v1.7.37 — 2026-11-07 — The three Occasion dropdowns (main booking, group booking, contact enquiry) now use a custom-built dropdown instead of the browser's built-in list, which was closing as soon as the mouse moved in Chrome and Edge. Same options, order and look. The original dropdown stays in the page hidden underneath, so the extra boxes (birthday name/age, company name, school), price, summary and saving are all unchanged. Keyboard works (arrows, Enter, Escape). Nothing removed.
- v1.7.36 — 2026-11-06 — Fixed online bookings not saving (customers saw "Something went wrong"). The final Book button asked the database to send the whole saved booking back, which the public page isn't allowed to read ("permission denied for table game_bookings"). The widget now creates the booking's ID itself and saves without asking for it back; the voucher step uses that same ID. No database change needed; nothing removed.
- v1.7.35 — 2026-09-27 — Added support for locked booking links generated from btb_app.html's quick-book popup: ?game=&date=&time=&locked=1 in the URL jumps straight to the details form with that slot fixed (no "Change" option) if it's still open, or shows a "no longer available" banner and falls back to the normal picker if it isn't. Paired with btb_app.html v16.4.48.
- v1.7.34 — 2026-09-03 — Fixed voucher code input being squeezed to near-zero width next to the Apply button (missing flex:1) — was unusable on mobile.
- v1.7.33 — 2026-09-03 — Gift voucher redemption at checkout. New "Got a gift voucher?" code field on the details screen, validated via the new public btb-public edge function (validate_voucher/redeem_voucher — no staff login needed, and never queries the vouchers table directly since anon customers have no read access to it). Discount applies to displayed total and deposit, recorded as a negative line in the booking's addons. Voucher is only marked used once the booking is actually confirmed, not at validation time, so an abandoned booking doesn't burn it.
- v1.7.32 — 2026-09-01 — Group booking request: rooms dropdown now offers 2, 3, or "Not sure — help us choose". Availability check gives a general guide (not a threshold comparison) when unsure is picked. Submission creates 2 linked placeholder rows in that case but clearly labels it "Not sure — help us choose" throughout (notes, client contact log, confirmation card) rather than silently defaulting to "2 rooms".
- v1.7.31 — 2026-09-01 — Group booking request: "More than 20" players now routes straight to the existing Contact Us enquiry form (prefilled with date/time/group-size) instead of continuing into the room-request flow — large groups often need a custom mix of rooms/VR/cafe/other formats (including formats not modelled here yet, e.g. Core Conspiracy), not just N escape rooms, so this needs a real person rather than the widget guessing a plan.
- v1.7.30 — 2026-09-01 — Group booking request: rooms dropdown limited to 2 or 3 (only 3 physical escape rooms exist). Player count field changed from exact number input to a rough headcount selector (Up to 10 / 11–15 / 16–20 / More than 20) — group requesters often don't know an exact number yet.
- v1.7.29 — 2026-09-01 — Added group booking request flow: "Need more than one room at once?" banner on the escape rooms screen opens a request form (date/time/players/rooms, then contact & occasion details, same fields as a normal booking). Shows a rough GM-availability guide (not a guarantee) using the existing getQualifiedStaffPool() logic summed across all escape games. Submits linked placeholder game_bookings rows (status 'group_request', shared group_booking_id, game_id 'TBD') — never auto-confirms, no payment taken, client is created same as a normal booking. Confirmation screen is visually distinct ("Request received" + pending badge) so it's never mistaken for a real booking. Staff review/split/confirm these in btb_app.html (separate build, not yet done).
- v1.7.28 — 2026-09-01 — Enquiries (Casual VR / Table hire / General enquiry / contact message) no longer trigger the "your booking is confirmed" email — they now set skip_confirmation_email like the waitlist save does, since an enquiry isn't a confirmed booking.
- v1.7.27 — 2026-09-01 — Fixed the real cause of waitlist entries not appearing on the calendar — none of the waitlist save steps checked whether the request actually succeeded, so a failure was silently ignored and the "You're on the list!" success message showed regardless. All three steps (find/create client, save booking) now throw and show a visible error if the server rejects them. Waitlist saves also now set skip_confirmation_email so a "booking confirmed" email doesn't go out for a waitlist request. Applied the same missing-check fix to the enquiry form's booking save.
- v1.7.26 — 2026-09-01 — Fixed "Notify me" being nearly unreadable on Full slots (was inheriting 30% opacity from the whole button — now only the time/status text dims, notify link stays full colour). Also fixed a stuck-blurred-background bug: all three "thanks" confirmation popups (waitlist, enquiry, contact message) had a Done button using `this.closest('div[style]').remove()`, which matched the wrong nested div and only removed the inner card, leaving the full-screen blur stuck. Now targets the actual overlay directly.
- v1.7.25 — 2026-09-01 — Added waitlist: "🔔 Notify me" link on Full/Call us slots opens a name+contact popup, links to clients via same find-or-create pattern as enquiries, saves as game_bookings status:'waitlist'.
- v1.7.24 — 2026-08-30 — Suite-wide mobile viewport fix: body/.split now use 100dvh instead of 100vh so they don't get clipped behind the browser's address bar on phones.
- v1.7.22 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app (used for staff admin preview — customers still reach it normally via the website, this doesn't change that).
- v1.7.21 — 2026-08-06 — Game card & VR Casual tooltips now open upward from the "i" icon (with a matching pointer arrow), same direction as the Step 1 category circle tooltips, instead of opening downward.
- v1.7.20 — 2026-08-06 — Board Game Cafe "How it works" panel is now a freely-orderable list of title/body lines (bookingText.cafeInfo.items) instead of 3 fixed fields — titles are editable and lines can be added/removed/reordered from the Page Text panel. Pricing line stays live-calculated but can be renamed/reordered.
- v1.7.19 — 2026-08-06 — Fixed VR Casual card tooltip not opening on tap — CSS only revealed a card-tooltip that was a direct child of the open card, but the VR casual icon/tooltip sits one level deeper in a wrapper div. Switched to a descendant selector.
- v1.7.18 — 2026-08-06 — Made page copy editable via settings (key: btb_booking_text) instead of hardcoded — the 4 category circle titles/tooltips, the cafe "How it works" panel text, and the VR casual card title/sub. Also added an optional "i" tooltip icon to game cards (Escape/VR/Cafe), driven by a new per-game `tooltip` field, and to the VR casual card. All fall back to today's wording if settings/field is blank, so nothing changes until edited.
- v1.7.17 — 2026-08-06 — Board Game Cafe "How it works" pricing line was a hardcoded "$2 per person per hour" that never updated when the rate was raised to $4 in settings. Now pulls the rate and minimum players live from bookingConfig, same as the price tag above it, so it can't go stale again.
- v1.7.16 — 2026-08-06 — Fixed reflected-XSS in the two enquiry thank-you popups (name/contact and first/phone/email now escaped via escapeHtml()). Also restored the submitContactEnquiry thank-you message text, which had gone missing.
- v1.7.15 — 2026-08-05 — Fixed confirm-booking arrow (was rendering as a broken curved blob pushed to the right). Now a simple straight down-pointing arrow stacked above the label, positioned under the ticket-main column so it starts under the ticket and points down onto the page.
- v1.7.14 — 2026-08-05 — Added a red curved arrow + "Confirm booking below" label under the ticket on the review screen, pointing down toward the Confirm Booking button. Shown/hidden alongside the Replay animation button.
- v1.7.13 — 2026-08-05 — Removed Game/Date/Time/Players rows from the review card underneath the ticket, since the ticket above already shows all four. Review card now starts with Name/Email/Phone.
- v1.7.12 — 2026-08-05 — Fixed "Have you played with us before?" showing "First time" as already selected when it first becomes visible (was silently auto-answered while hidden, stale answer stuck around once shown). Added a "Replay animation" button on the ticket, visible only on the review screen. Ticket highlight animation nudged slightly slower per feedback (~6.8s total, up from v1.7.11's ~5s).
- v1.7.11 — 2026-08-05 — Replaced realistic-looking placeholder names ("Sarah Robinson" / "sarah@example.com") with neutral placeholders across booking, contact, and enquiry forms. Fixed scroll race that could leave the review-screen ticket animation off-screen. Ticket highlight animation reworked: red flash instead of teal, game name now gets a matching red box (not just text pulse), sequence overlaps and runs much faster (~5s total, down from ~20s). Note: v1.7.1 entry below is stale — actual file has progressed well past that point (merged deepseek/ build, SSO, security fixes, etc.) without matching VERSIONS.md entries; recommend a full changelog reconciliation next time this file is substantially touched.
- v1.7.1 — 2026-07-28 — Seeded from repo (no changelog note found in code at this version)

## gift_voucher_request.html
- v1.1.11 — 2026-12-07 — Players box gets big − / + buttons (btb_stepper.js).
- v1.1.10 — 2026-11-28 — Customer lookup now uses one find-or-add step (public_get_client_id), so the page can no longer be used to test whether an email or phone belongs to a customer. Nothing visible changes.
- v1.1.9 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for customers and no customer details are sent. Nothing existing was changed or removed.
- v1.1.8 — 2026-08-30 — Suite-wide mobile viewport fix: body now uses 100dvh instead of 100vh so it doesn't get clipped behind the browser's address bar on phones.
- v1.1.7 — 2026-08-24 — Replaced realistic-looking placeholder text ("Sarah Robinson" / "021 123 4567" / "sarah@example.com") in the contact fields with generic placeholders, matching the same fix applied to the new game_wishlist_form.html.
- v1.1.6 — (undated, not logged at the time) — Fixed Android text-size-adjust bug: the installed (standalone) PWA rendered noticeably larger/zoomed compared to a normal browser tab, cutting off content on the right (Android font-boosting behaves differently in standalone mode). Added text-size-adjust:100% to disable it.
- v1.1.5 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app (used for staff admin preview — customers still reach it normally via the website, this doesn't change that).
- v1.1.4 — 2026-07-29 — Added phone number (0220 537 365) to the "having trouble loading" error screen
- v1.1.3 — 2026-07-29 — Fixed silent failure if live settings can't load: now shows a clear error screen with a refresh button instead of quietly continuing on stale hardcoded prices
- v1.1.2 — 2026-07-29 — Security/bug fixes: escaped confirmation-screen fields (self-XSS); fixed calcPrice() to respect each game's pricingType instead of always using tiered pricing — was mispricing VR Hour, Mini Escape Room, Board Game Cafe vouchers
- v1.1.1 — 2026-07-28 — Seeded from repo (no changelog note found in code at this version)

## waiver.html
- v1.0.9 — 2026-12-12 — 'Done Adding Players' with a teammate's details typed but not saved now offers to save them first, instead of dropping them.
- v1.0.8 — 2026-12-07 — Game icons can be pictures (btb_icon.js); game dropdown shows the name only for picture icons.
- v1.0.7 — 2026-11-23 — Pre-fill works when staff open it from BtB App (their login); public visitors fill in by hand.
- v1.0.6 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for customers and no customer details are sent. Nothing existing was changed or removed.
- v1.0.5 — 2026-08-30 — Suite-wide mobile viewport fix: body now uses 100dvh instead of 100vh, and its bottom padding now adds env(safe-area-inset-bottom) so the signature/submit area isn't hidden under the iPhone home-indicator area.
- v1.0.3 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app.
- v1.0.2 — 2026-08-02 — Fixed silent failure if live game settings can't load: previously fell back to a stale 4-game hardcoded list with no indication anything was wrong. Now shows a clear "having trouble loading" screen with a refresh button instead, matching gift_voucher_request.html / booking widget pattern
- v1.0.1 — 2026-07-29 — Security fix: escaped roster names and role before inserting into innerHTML on the review screen, closing a same-session reflected-XSS risk on shared front-desk devices
- v1.0.0 — 2026-07-28 — Seeded from repo (no changelog note found in code at this version)

## client_profile.html
- v1.1.3 — 2026-12-07 — Back arrow fixed: it did nothing when the profile had been opened in a new tab from Clients. Now that tab closes and the Clients tab refreshes the client (so changes like a new company show); if you came to the profile in the same tab it goes back; from a bookmark or link it opens the client on the Clients page.
- v1.1.2 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down).
- v1.1.1 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.1.0 — 2026-11-23 — Invoices card (admin/manager) with status, overdue and amount owing.
- v1.0.9 — 2026-11-23 — Bookings card: every booking for the client with games played and total booked; tap to open that day in BtB App.
- v1.0.8 — 2026-11-22 — New "Package" button next to Book opens the hire package builder in btb_app.html for this client.
- v1.0.7 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v1.0.6 — 2026-11-03 — Added a "Book" button to the top bar: opens the booking form in btb_app.html pre-filled with the client's name, phone and email and linked to their profile. Requires btb_app.html v16.4.52+.
- v1.0.5 — 2026-08-30 — Suite-wide mobile viewport fix: body now uses 100dvh instead of 100vh so it doesn't get clipped behind the browser's address bar on phones.
- v1.0.3 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app.
- v1.0.2 — 2026-08-02 — Single sign-on: switched from its own separate sessionStorage session ('btb_profile_user') to the shared localStorage session ('btb_staff_session') used by every other staff app
- v1.0.1 — (undated, pre-existing) — Updated links to point to the renamed clients.html (was client_overview.html)
- v1.0.0 — (undated, pre-existing) — Initial build

## clients.html
- v1.5.22 — 2026-12-10 — The ← Clients button on a client always returns to the list. It sometimes did nothing when the client had been opened from a link or after coming back from Book/Profile.
- v1.5.18 — 2026-12-07 — New-booking Players box gets big − / + buttons (btb_stepper.js).
- v1.5.17 — 2026-12-07 — Companies: clients with the same Company text are grouped (ignores capitals, spaces, full stops, 'C/-' and 'Ltd'; junk like 'n/a' or a phone number doesn't count). The client page shows the company under the contact details with everyone else at it (tap a name to open them), a pencil / '+ Add company' to set or change it right there, and '+ Add someone at this company' (New client form opens with the company filled in). The New client form has a Company / group box (an existing client matched by email/phone only gets it if they had no company). List search also finds companies. The Email box has a 'To' picker when others at the company have an email: send to this client or a colleague; a template's {{first_name}} uses the person it goes to, and the email is saved on that person's record (a note says so before sending). Reply on an email always goes back to the person who wrote. No database or edge function change.
- v1.5.16 — 2026-12-07 — Abandoned bookings no longer create a to-do. The client is still matched/created, tagged "Incomplete booking", and the abandoned booking is still noted in their history.
- v1.5.15 — 2026-12-07 — Client view redesigned (modelled on Help Scout / HubSpot / Gmail): a client opens as a full page (← Clients button or the browser Back button returns to the list; clients.html?client=ID opens one directly) instead of a panel over the list. Details down the left (tappable email/phone, status, Book / Hire package / Profile & bookings). Emails, calls and notes are one-line rows, newest first (who · subject — preview · date, To-do/Done tag); click to read the whole email with its paragraphs, plain-text line wrapping tidied, quoted earlier emails tucked behind 'Show earlier emails', Reply button fills 'Re: subject'. To-dos are a short line ('Reply to email: subject', 'Waiting for their reply: subject') that jumps to the message. Email and Log call/note forms open from buttons. 'Clear all to-dos' only shows with 2+ to-dos.
- v1.5.14 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). Gamemaster Own only see their own clients (database rule). Role fallback is now Gamemaster Own.
- v1.5.13 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.5.12 — 2026-11-24 — "Abandoned booking" to-dos can't be made twice when two Clients pages are open at once, and one that fails to save is tried again next time. If a new client's enquiry details can't be added to their history, it now says so. Nothing removed.
- v1.5.11 — 2026-11-23 — "Profile & bookings" opens in a new tab. Open to-dos shown once (top list, with when/how they arrived), not repeated in History; done to-dos marked in History. Saves checked (to-do tick/edit/assign, status, log a call — the box isn't cleared if it didn't save). clients.html?templates=1 opens Email templates. Email matching ignores capitals. Phone layout.
- v1.5.10 — 2026-11-22 — Sidebar back link to the main app now says "BtB App" (was "Calendar"), same as every other page.
- v1.5.9 — 2026-11-22 — New "Package" button next to Book opens the hire package builder in btb_app.html for the selected client.
- v1.5.8 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v1.5.7 — 2026-10-31 — Added a "Book" button to the client side panel (next to Edit profile): opens the booking form in btb_app.html pre-filled with the client's name, phone and email and linked to their profile. Requires btb_app.html v16.4.52+.
- v1.5.6 — 2026-08-30 — Suite-wide mobile viewport fix: sidebar and slide-in side panel now use 100dvh instead of 100vh so they don't get clipped behind the browser's address bar on phones. Added safe-area-inset-bottom padding to the panel body so form fields/buttons aren't hidden under the iPhone home-indicator area.
- v1.5.5 — 2026-08-23 — Fixed reply-by-email thread logging: sent replies now save the actual subject and plain-text body to client_interactions, so the thread view shows what was really sent instead of just the template name. Applies to send_enquiry_template_email (edge function also updated in the same fix).
- v1.5.4 — 2026-08-10 — Status filter changed from pill/chip buttons to a dropdown select (matches the Source filter style). Removed now-unused .filter-chip CSS.
- v1.5.2 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app. (Note: code's internal BUILD_VERSION had already reached v1.5.1 before this — ahead of what was last logged here; gap not reconciled.)
- v1.4.3 — 2026-08-02 — Removed the Enquiries nav link and the enquiry-badge's link out to enquiries.html (being retired, functionality already folded in here) — badge now just shows status, click opens the client panel like the rest of the row
- v1.4.2 — (undated, pre-existing) — Single sign-on (shared localStorage session key 'btb_staff_session') + fixed login screen briefly flashing on load when already logged in
- (earlier history not logged here before today — VERSIONS.md didn't have a section for this file until now)

## clients_mobile.html
- v1.3.15 — 2026-12-10 — The Back to clients button always returns to the list (same fix as clients.html v1.5.22).
- v1.3.11 — 2026-12-07 — Same tidy client view as clients.html v1.5.15: tappable email/phone, button grid, short to-do lines that jump to the message, one-line message rows (newest first) that open to the full email with paragraphs, quoted earlier emails tucked away, Reply on each email, Email/Log forms open from buttons, phone Back button returns to the list, inbox previews cleaned up.
- v1.3.10 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). Gamemaster Own only see their own clients (database rule). Role fallback is now Gamemaster Own.
- v1.3.9 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.3.8 — 2026-11-24 — Ticking a to-do, assigning it, editing a note and quick-adding a note now show an error if the save fails (a failed quick-add used to vanish silently). Nothing removed.
- v1.3.7 — 2026-11-23 — "Clear to-dos" (was Mark resolved) only shows when there are open to-dos; open to-dos not repeated in the thread; clear is checked.
- v1.3.6 — 2026-11-22 — Bottom-bar button back to the main app now says "BtB App" with a home icon (was "Calendar"), same as every other page.
- v1.3.5 — 2026-11-22 — New "Package" button next to Book opens the hire package builder in btb_app.html for the selected client.
- v1.3.4 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v1.3.3 — 2026-11-03 — Added a "Book" button to the client thread header (next to Edit profile): opens the booking form in btb_app.html pre-filled with the client's name, phone and email and linked to their profile. Requires btb_app.html v16.4.52+.
- v1.3.2 — 2026-08-23 — Fixed reply-by-email thread logging: sent replies now save the actual subject and plain-text body to client_interactions, so the thread view shows what was really sent instead of just the template name. Applies to send_enquiry_template_email (edge function also updated in the same fix).
- v1.3.1 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app. (Note: code's internal BUILD_VERSION had already reached v1.3.0 before this — ahead of what was last logged here; gap not reconciled.)
- v1.2.5 — 2026-08-02 — Removed the Enquiries nav link (enquiries.html being retired, functionality already folded into clients.html)
- v1.2.4 — 2026-07-28 — Single sign-on (shared localStorage session key 'btb_staff_session', also fixes a token-refresh bug where refreshAuthToken() was saving to the wrong key 'btb_user' instead of 'btb_inbox_user') + fixed login screen briefly flashing on load when already logged in

## task_hub.html
- v2.11.1 — 2026-12-12 — Checklist editor: changing an item's text no longer hits a script error (the summary line under it updates, pasted line breaks are joined).
- v2.11.0 — 2026-12-12 — Finishing a checklist closes the other open copies of that same checklist (skipped with a note, kept in History). A copy for a game later today that hasn't been played yet stays open.
- v2.10.0 — 2026-12-12 — Each checklist shows once. 'Start a checklist' carries on with the open copy instead of making another. Only one shut down per room open at a time. Job lists show one row per checklist with 'N copies open'.
- v2.9.2 — 2026-12-08 — Checklist number questions (counts and %) have big − / + buttons (uses btb_stepper.js); typing still works. Other units stay as a plain box.
- v2.9.1 — 2026-12-08 — Checklist editor: item text and instructions wrap and the box grows to fit. All typing boxes are white with a darker outline (teal when selected).
- v2.9.0 — 2026-12-08 — New checklist type 'Room shut down' (database: sql/2026-12-08_shutdown_checklists.sql). Due after each game unless the room's next game starts within its reset time. Own 'Shut down' button in Start a checklist.
- v2.8.1 — 2026-12-08 — Fix: ticking or answering an item no longer scrolls the checklist back to the top.
- v2.8.0 — 2026-12-08 — To-dos in the 'App & computer' area are shown in their own collapsible section (closed until tapped).
- v2.7.0 — 2026-12-07 — Start a checklist grouped: today's games first (booking times, Set-up / Reset buttons), then the other games, then Opening & closing, Health & safety, Maintenance, Other, Owners' jobs (owners only); search box. Cash-up button only for owners and logins with the Cash-up tick (Staff Portal › Staff › Logins & access).
- v2.6.0 — 2026-12-07 — Room board sorted by urgency (needs reset before a game today, soonest first → needs reset, no game today → set-ups → ready). New tag on rooms needing a reset: 'Game at 7:22pm — reset first' / 'Game in N min — reset now' (flashes within the hour); no game today = orange card, 'No games today — not urgent'.
- v2.5.1 — 2026-12-07 — Room board button renamed 'Not reset' → 'Mark as not reset'; on a finished reset record 'Room not reset' → 'Mark room as not reset'. Wording only.
- v2.5.0 — 2026-12-07 — New checklist timing 'Before every game in this room' (for room set-ups): one job per game; the next game's set-up appears once the game before it has finished; unfinished set-ups for games that are over are closed as skipped. Job list says 'for 3:30pm game' on set-ups. Database: cl_templates trigger check allows 'before_booking' (sql/2026-12-07_checklist_before_every_game.sql). Set up for Sherlock and Gregg set-up (copied from Connecteam) use it.
- v2.4.0 — 2026-12-05 — To-dos separated from checklists. New table cl_todos (run sql/2026-12-05_todos.sql first): the 32 owners' to-dos and the one-off maintenance job (Bolts for Gregg) are moved across, their old one-tick checklists switched off and any open runs marked skipped 'Moved to To-dos' (nothing deleted; History keeps the old records). The Owners tab is now a To-dos tab for everyone (👑 owners-only to-dos are hidden from staff by the database): quick Add box, groups Overdue / Due soon / Later / No date, one-tap ✓ Done with Undo, a Done list (with Undo), notes, due date, repeats (week / month / 3 / 6 months / year — ticking a repeating one makes the next one), show-before days, room, given to, 'Not needed any more' (cancelled, not deleted). Due to-dos show on Today in their own To-dos section; phone reminder once per due date (owners, or the person it's given to). Checklists tab and Start a checklist now only show real checklists. Link task_hub.html?tab=todos opens To-dos.
- v2.3.0 — 2026-12-05 — Checklist editor easier to use. Checklist settings (name, type, room, who, when, notes, switched on) are in their own bubble at the top; when editing an existing checklist it starts folded away as a one-line summary with a Change button. Items show as short one-line rows you type straight into, with a summary line underneath (type, must answer, quick reset, follow-ups…); tap ⌄ to open that item's extra settings (type, choices, instructions, photo, follow-up, move, remove). New Add box under the list: type an item, press Enter, type the next. Paste a list (one per line, # for a heading, or cells copied from Excel). Import from Excel (.xlsx/.xls/.csv; Item, Type, Choices, Instructions, Must answer, Quick reset columns) with a preview before adding, plus a downloadable blank template. Removing an item now asks first. Imported items are only saved when you press Save checklist. Nothing removed.
- v2.2.5 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down).
- v2.2.4 — 2026-11-28 — 'Every open day' jobs (Opening) only show for the current day: older unfinished ones are closed as skipped ('Not needed — only the current day's job is kept') instead of piling up as Overdue.
- v2.2.3 — 2026-11-27 — Error log fix ('JWT expired' on Today): coming back to the tab now renews the login before reloading Today; any 'login expired' answer renews it and tries once more; no internet or Supabase down no longer signs you out (tries again in a minute). Nothing removed.
- v2.2.2 — 2026-11-26 — Fixed rooms going back to "Ready" the next day after being marked "Not reset". The room board only looked at today's reset jobs, so a sent-back room (or one not reset after the last game) showed Ready again next morning even though its job was still open. Now any open reset job for the room from today or earlier keeps it on NEEDS RESET, with "Waiting since <date>" and every send-back note shown. Finishing a reset makes the room ready: its other open reset jobs are marked skipped with a note ("Covered by reset done by … at …"). Nothing deleted.
- v2.2.1 — 2026-11-24 — Green "✓ Fixed" button on each open / being-fixed issue card (Issues list and Today's jobs). Tapping it asks for optional comments ("What was done") and cost, then marks the issue Fixed with who and when — same result as setting Status to Fixed in the full issue. Tapping the rest of the card still opens the full issue. Nothing removed.
- v2.2.0 — 2026-11-23 — Room board shows every in-house escape room; rooms with no reset checklist get "Add reset checklist" (starter list with the maintenance question). "Not reset" on a ready room: what's wrong + who should fix it (notified) → room shows NEEDS RESET with the reason. Finished checklists can be reopened (Edit answers).
- v2.1.0 — 2026-11-22 — Task Hub Phase 2: issues appear as maintenance jobs on Today with their own tick-off steps; Owners tab (jobs/renewals with reminders); Health & safety (incident register, hazard register, safety checks); Cash-up against POS takings; battery/readings history; phone notifications. Nothing removed.
- v2.0.0 — 2026-11-22 — Task Hub rebuilt (Phase 1). One kind of checklist for room reset, room set-up, opening, closing, maintenance, owners-only and health & safety. Items can be a tick, OK / Not OK, dropdown, number (e.g. battery %, with a "warn below" level), note, photo or heading, with instructions, a "how it should look" photo, and follow-up questions that only appear for a chosen answer (e.g. Maintenance needed? Yes → What's wrong? + Photo). Reset/set-up lists have a Quick reset (only the items ticked "in quick reset") for GMs who know the room. Each checklist is due by its own rule (after every game in the room, before the first game, every open day, on a schedule, once, or when started) and is given to Anyone, a role or a person. Today screen: room board (NEEDS RESET in red, pulsing when the next game is within 45 min / Ready with who and when), Today's jobs open to anyone, jobs given to you, given to others (managers), coming up, done today. Every finished checklist is kept (who, when, how long, every answer and photo) — History with filters, CSV and review comments. Not OK / maintenance-needed / low readings raise Issues automatically; problems can also be reported directly; Issues list by area with status, who's fixing it, notes and cost. Checklist editor and Settings > Rooms & areas (add, rename, reorder, switch off, link to a game). Built on new tables (cl_*); the old task tables are untouched and no longer used by this page. Existing Sherlock reset, opening tasks and the 3 maintenance jobs were brought across.
- v1.7.5 — 2026-11-22 — Sidebar back link to the main app now says "BtB App" (was "Calendar"), same as every other page.
- v1.7.4 — 2026-11-16 — Error logging. Uncaught errors and failed background tasks on this page are now saved to the Supabase error_logs table so they show up in the app under Settings > Errors (page name, build version, time, device; at most 20 per page load, duplicates skipped). Nothing visible changes for staff. Nothing existing was changed or removed.
- v1.7.3 — 2026-08-30 — Suite-wide mobile viewport fix: app-wrap now uses 100dvh instead of 100vh so it doesn't get clipped behind the browser's address bar on phones.
- v1.7.2 — 2026-08-30 — Fixed timezone bug: todayStr() was using the device's local clock/timezone instead of being NZ-anchored, so daily task generation/loading (ensureDailyInstancesForToday, loadDailyInstances) could pick the wrong date if a device's clock or timezone was off. Now uses Pacific/Auckland via Intl.DateTimeFormat, matching the pattern used in the other apps.
- v1.7.1 — 2026-08-10 — Daily Tasks list now groups templated tasks under expandable category headers (Opening/Shutdown/Tech/etc, with a done-count badge), instead of one flat list. Tasks with no category fall into "Uncategorized". One-off tasks still show separately below, ungrouped.
- v1.7.0 — 2026-08-10 — Added Daily Categories admin screen (new daily_task_categories table, same add/rename/activate pattern as Checklist Types) so Opening/Shutdown/Tech-style categories can be managed in-app. Grouped/expandable display on the Daily Tasks tab itself is a follow-up step, not yet done.
- v1.6.2 — 2026-08-08 — Added PWA install tags (manifest/apple-touch-icon/theme-color + service worker registration) so this page is part of the installable staff app.
- v1.6.1 — 2026-08-05 — General Tasks: added Every 3 months, Every 6 months, and Yearly to the repeat options (alongside daily/weekly/monthly). Quarters start Jan/Apr/Jul/Oct, half-years start Jan/Jul, years start Jan 1 — same auto-refresh mechanism as the other repeat options.
- v1.6.0 — 2026-08-05 — General Tasks tab is live: a new sidebar item (visible to everyone) showing tasks assigned to a specific person, a role, or open to anyone. Each task has a title, optional instructions, urgency (Low/Medium/High/Urgent), tags, and either a one-off due date or a repeat schedule (daily/weekly/monthly — auto-generates a fresh occurrence each period like Daily Tasks does). Staff only see tasks relevant to them (their own, their role, or unassigned); admins/managers with template-edit permission see everything and get a "New task" button plus an edit/deactivate option on each task. Marking a task done prompts for an optional completion note, visible afterwards next to "Done by [name]".
- v1.5.0 — 2026-08-05 — First piece of General Tasks (role/person-assigned tasks, separate from Daily Tasks and Room Checklists). Added general_task_tags, general_task_templates, general_task_instances tables. New "Task Tags" sidebar item lets you add/rename/deactivate tags (same pattern as Checklist Types). The actual General Tasks task list/tab is not built yet — this is just the tags and the underlying tables.
- v1.4.1 — 2026-08-05 — Daily Task History now displays as a compact table (Task / Status / Done by / Time) instead of stacked cards, so it takes up much less room on screen.
- v1.4.0 — 2026-08-05 — Daily Task History: admins/managers now have a "History" link on the Daily Tasks screen that opens a date picker and shows every daily task (recurring + one-off) recorded on any past day, including who completed it and when, or "Not done" if it wasn't.
- v1.3.0 — 2026-08-05 — Daily Tasks screen now has a quick "Add a one-off task for today" box, separate from the recurring Task Templates system. These one-off tasks only exist for today (daily_task_instances.template_id is NULL, with a plain text label instead), show "Added by [staff] · one-off" in their meta line, and can be checked off or deleted like any other daily task — they never repeat or carry over to future days on their own.
- v1.2.0 — 2026-08-05 — Conditional fields: a checklist field can now be set to "only show if" another checkbox/multiple-choice field on the same checklist has a specific answer. Added depends_on_field_id/depends_on_value columns to task_template_fields; template editor has a picker to set this per field; staff fill-out form now shows/hides these fields live as answers change, and hidden fields are skipped entirely on submit (not saved, not required, not flagged for review).
- v1.1.0 — 2026-08-04 — Checklist types (Reset/Setup/Shutdown) are no longer hardcoded. Added task_checklist_types table + new "Checklist Types" sidebar item (visible to anyone with can_edit_task_templates) to add/rename/deactivate types. Both the staff-facing "Checklist type" dropdown and the admin template editor dropdown now read from this table live instead of a fixed 3-option list.
- v1.0.0 — (undated, pre-existing) — Initial build

## invoices.html
- v1.8.0 — 2026-12-11 — Invoices for bookings are now due 4 days after playing (was 14 days after the invoice date). Deposit-only and other-charge invoices are unchanged.
- v1.7.1 — 2026-12-10 — Record a payment: 'Bank ref' renamed 'Statement ref / comment' to match the voucher screen. Left blank it still saves the invoice number.
- v1.7.0 — 2026-12-07 — New 'Note on the invoice (the customer sees this)' box under the private note; it prints on the invoice, in the email and on the view/PDF link. 'Pay for who comes' button fills in: booked for N people, charged only for who comes down to a minimum (default 3 for one room, 4 per room for two or more; change it in the box) as each room needs a game master; updated invoice after the visit. Needs new column invoices.customer_note.
- v1.6.5 — 2026-12-07 — Deposit invoices (and "Deposit due now") use the deposit set on the booking in BtB App ("Deposit to ask for") instead of always $35 per game; deposits already paid aren't asked for again.
- v1.6.4 — 2026-12-07 — Emailing or resending an invoice now also adds it to the customer's Emails, calls and notes on the Clients page (invoice number, who it went to, total, deposit, due date, PO and the view link; not a to-do). If that note can't be saved the invoice is still sent. INV-1176 (Olivia Sila, sent before this) was added to her history by hand.
- v1.6.3 — 2026-11-28 — Page access check: added btb_access.js — opening this page by link now needs the right tick/role in Settings > Logins & Roles, otherwise a 'No access' screen shows (admins always get in; does nothing if the internet/Supabase is down). (admin/manager)
- v1.6.2 — 2026-11-28 — No sign-out on network/server trouble (token refresh retries in a minute; session check only signs out on 401/403); login renewed before Supabase requests if it has run out; 401 'JWT expired' renewed and retried once.
- v1.6.1 — 2026-11-24 — A deposit invoice paid in more than one go now adds up on the booking (before, only the last part was kept as the deposit). Asks before recording a payment that takes the invoice over its total. Nothing removed.
- v1.6.0 — 2026-11-23 — 'Invoice' from a booking that already has one opens it (or lists them with 'Make another'), so duplicates aren't made by accident. (Removed an accidental duplicate draft INV-1176 for Chris Harrison; numbering reset so INV-1176 is next.)
- v1.5.0 — 2026-11-23 — Invoice request for a booking with an existing unpaid invoice → offer to update that invoice with the customer's details.
- v1.4.0 — 2026-11-23 — 'Deposit due now' amount (auto $35 × games on full invoices for upcoming bookings) printed as 'Deposit of $X due now… Balance … due by …'.
- v1.3.0 — 2026-11-23 — '+ Add an item' with games & activities (Booking Config prices: per person by group size or flat), hire games and products; fills name + unit price; whole-number quantities; changing players re-prices per-person games unless the price was typed.
- v1.2.0 — 2026-11-23 — Status banner (NOT PAID YET / PART PAID / OVERDUE / PAID IN FULL / VOID); payment form hidden behind 'Record a payment received…' with a 'Save payment' button; Edit invoice on sent invoices (Save changes / Save & resend).
- v1.1.0 — 2026-11-23 — New invoice: customer search → their bookings/packages → Deposit or Full (or other charges for that customer); invoices must be linked to a customer; add product lines from Products; drafts reopen with their booking; link to customer profile.
- v1.0.0 — 2026-11-23 — New. Tax invoices made in the app instead of Xero (numbers carry on from Xero: next INV-1175). To do tab: customer invoice requests + drafts; Unpaid (with overdue), Paid, All. Make an invoice from a booking/package (deposit $35 per game, or full amount — games, food/drink/extras, hire fees, less any deposit already invoiced; deposits paid another way show as payments) or a blank one; edit lines (GST-inclusive), dates (14-day terms), PO, 'what it's for', billing address; save draft / save & email (from invoices@mail.btbescaperooms.co.nz, with a view / print / PDF link). Record payments (amount, date, method, bank ref) — also marks the booking deposits paid (deposit invoice) or adds payments to the bookings (full invoice). Void keeps the number. Print / PDF on the BtB letterhead. Admin / manager only.

## invoice_request.html
- v1.1.1 — 2026-12-11 — Payment choices made clear: deposit now (rest on the day), full amount now, or full amount after playing (due within 4 days). Removed the separate 'due on the day or within 4 days' line that clashed with them.
- v1.1.0 — 2026-12-11 — Removed the 'Payment terms you need' box; the form now says payment is due on the day or within 4 days after playing.
- v1.0.0 — 2026-11-23 — New public page (private link from the confirmation email / booking page): customer gives company name, contact, invoice email, phone, PO / reference, what the invoice should say, deposit / full now / full after, billing address, payment terms, notes. Saved as an invoice request + a to-do on the client.

## invoice_view.html
- v1.0.1 — 2026-12-07 — Loads invoice_render.js v1.2.0 so the Note shows. Paired with btb-public v6 (invoice_view returns customer_note).
- v1.0.0 — 2026-11-23 — New public page: the customer's link to view / print / save their invoice as PDF (private link in the invoice email).

## invoice_render.js / invoice_letterhead.png
- invoice_render.js v1.2.0 — 2026-12-07 — Grey 'Note:' box (the invoice's customer_note) under the due date / deposit box.
- v1.1.0 — 2026-11-23 — Deposit-due-now box.
- v1.0.0 — 2026-11-23 — Shared TAX INVOICE layout (matches the Xero template: date, number, reference, GST number 132-864-330, address, lines with quantity / unit price / GST / amount, subtotal, GST, total, payments, amount due, due date, how to pay). Letterhead image from the Xero template.

## booking-request (edge function)
- v1.1.0 — 2026-11-24 — Second reminder to the owners 6 hours after the first "needs you" alert (requestReminderHours). A request still unanswered 6 hours before the game (requestAutoCancelBeforeGameHours) is cancelled automatically: note on the booking, the customer is emailed to call to rebook (and a to-do is added on their client record), and the owners are told. No early false "nobody could be asked" alerts for requests saved in the last 15 minutes. Busy check counts a GM going out with a hire from drop-off to pick-up. Deployed as Supabase version 2; source in edge-functions/booking-request.

## calcom-booking-intake (edge function)
- v1.3.0 — 2026-11-24 — cal.com cancellations and reschedules are handled automatically: a cancelled cal.com booking is marked cancelled (note + to-do on the client to check the deposit); a moved one gets its new date/time (note + to-do to check the GM is still free). The same cal.com booking can never be saved twice (cal.com's booking id is stored in game_bookings.calcom_uid). Other cal.com messages are ignored. The log no longer prints customer details. Needs "Booking cancelled" and "Booking rescheduled" ticked on the cal.com webhook. Deployed as Supabase version 9; source in edge-functions/calcom-booking-intake.

## edge-functions/today-request
- v1.0.1 — 2026-11-28 — Phone notification and owners' email link open BtB App straight on the request.
- v1.0.0 — 2026-11-28 — New. 'new' (from the database trigger): phone notification + email to the owners about a time request. 'reply' (owners/managers from BtB App): accept / decline / suggest, emails the customer.
