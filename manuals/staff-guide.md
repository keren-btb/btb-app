# BtB App — Staff guide

Plain-words guide to every part of the BtB App. Who can see each part depends on your login (see "Logins, roles and PINs"). Last checked against the app on 14 Dec 2026 (BtB App 16.6.21, Staff Portal 2.12.1, POS 1.9.56, Task Hub 2.18.2, Front desk 1.12.0, Control Room v29).

## Getting started

### Where the app lives
- Staff pages: btbescaperooms.co.nz/app/ (start at the BtB App, btb_app.html). Old /test/ links forward there by themselves.
- Customer pages: btbescaperooms.co.nz/book/ (booking page, gift vouchers, waiver, invoices, game wishlist).
- Add it to your phone's home screen to use it like an app. All the staff pages install together as "Beyond the Box Staff".

### If the app won't load
- First try the backup copy of the app: btb-app.pages.dev/test/btb_app.html (the front desk screen is btb-app.pages.dev/test/front_desk.html). It's the same app with the same bookings, and it updates by itself whenever the app changes, so anything you do there is saved as normal. You need to sign in again there, with the same username and password.
- The backup copy helps when only our website's server is down. It won't help if the shop's internet is out, or if the app's database is down, because both addresses use the same database.
- The front desk screen keeps its own copy of today and the next 7 days, so it still opens and shows the bookings when the shop's internet, the website or the database is out, even after a restart. A yellow bar says "No connection" and when the bookings were saved. See "When there's no internet" under Front desk screen (29 Dec 2026).
- If neither address loads and a customer rings or walks in wanting to book: write their name, phone number, what they want to book and when on paper, tell them we'll call back to confirm, and pass it to Keren to call them back. Add the booking in the app once it's working again (29 Dec 2026).

### Signing in
- Sign in once with your username and password; every staff page shares the same sign-in.
- Tap "See password" under the password box to check what you typed, and "Hide password" to cover it again. It starts hidden, and hides again when you sign in (25 Dec 2026).
- If an owner has set "New password at next login", you'll be asked to choose a new password first.
- The app does not sign you out when the internet drops or the system is down; it tries again a minute later.
- If you open a page your login isn't allowed to use, you see a "No access" screen with a button back to a page you can use.
- In POS, tapping your name at the top asks "Sign out of the BtB app?" first. Signing out signs out every open BtB page on that device. It also ends that login for good, so a copy of it can't be used later. Your other phones and computers stay signed in (27 Dec 2026).

### The top menu (BtB App)
- POS (green), Waiver (purple), Calendar, Clients, Task Hub, Settings.
- Tap your initial (top right) for the profile menu: Staff Portal, Control Room, Front desk, Booking page, Gift voucher, Plugs & cameras (managers/admins), Sign out.

### The tab bar along the bottom
- Every staff page has the same bar along the bottom: Calendar, Front desk, POS, Tasks and More. The page you're on is highlighted.
- Staff see a red number on Tasks (on the calendar, Staff Portal and Task Hub) when there are to-do jobs for them or for anyone (29 Dec 2026). Owners' and admins' logins don't show it.
- Calendar takes you back to the calendar on the day you were last looking at (or today, if that was more than 12 hours ago). It opens in the same window, so you don't end up with lots of calendar tabs.
- More opens the other pages: Clients, Staff Portal, Control Room, Reports, and for managers Invoices, Receipts, Plugs & cameras and the Website pages; owners also see the Activity log. Help is there for owners (Help is owners-only at the moment). Most pages also have a small round ? button for owners. POS and Receipts don't, so it can't cover Pay or Save receipt: there, tap More, then Help, and it opens at that page's part of this guide. In Settings, these screens don't show it either, so it can't cover Add, Save or Create login: Statuses, Business details, Website wording, Booking Config, Page Text, and Logins & Roles. There too, tap More, then Help.
- You only see the tabs your login can use. The front desk login doesn't get the bar; it stays on the front desk screen.
- Each page's own menus and "BtB App" links still work as before.

### If you leave without saving (from 26 Dec 2026)
- If you've typed or changed something and not saved it, the app asks before you leave: Save, Don't save, or Stay on this page. This is on every staff page.
- Forms that send, book or take money ask Stay and finish, or Leave without saving, so nothing goes out by accident.
- Closing or reloading the page shows your browser's own warning. A Cancel button doesn't ask.

### Help alerts
- Ask for help sends an alert to staff phones and shows a banner on the BtB App, Control Room and the front desk screen. Tap Got it to clear it.

### Phone notifications
- Allow notifications when asked. You get alerts for help, shifts offered to you, new documents to read, Task Hub jobs handed to you and (owners) customer messages and requests.

### The 6-number sign-in code (owners and admins, Jan 2027)
- It isn't on until Keren says so. Staff and the front desk login are never asked for a code.
- Once it's on: sign in with your name and password as usual, then type 6 numbers from your phone. Tick "Remember this iPhone" (or computer) and it doesn't ask there again for 90 days, even if you sign out.
- Only remember your own phone or computer. On the shop's shared computer leave it off: it then asks at each sign-in, and once more the next day if you stay signed in.
- Set it up: More › Sign-in code › Set up my codes. It takes about a minute, and the same codes open past customers too, so you only do this once.
- On an iPhone: open the app on the iPhone itself, press "Yes, this iPhone", then "Add it to Passwords" and pick the password for btbescaperooms.co.nz. No other app is needed. When a code is asked for, the iPhone may offer it above the keyboard; otherwise open Passwords, then Codes.
- iPhone owners: BtB's icon on the home screen and Safari each remember separately, so press "Remember this device" in the one you use. The icon is best. Safari forgets a website after about a week of use without opening it, and would then ask for your password and a code again.
- On an Android phone: press "Open my codes app", or do it on a computer and scan the square with the app you use for your other 2-step logins.
- Your other phones and computers: sign in on each, open More › Sign-in code and press "Remember this device".
- Add a second phone or a tablet as well (Add another phone), in case you lose the first one.
- Can't get a code? Ask the other owner to open More › Sign-in code › Help someone sign in, press Get numbers beside your name, and read you the 6 numbers. They work once, for 15 minutes. Owners: make sure it's really them asking before you read them out.
- Lost a phone or computer: on another one, open More › Sign-in code. Press "Forget all my other devices", and if it made your codes, add a new phone and Remove the lost one. An owner can also press "Forget them" beside someone else's name.
- A new admin login, or one with no phone set up, gets in the first time with numbers from Help someone sign in, and is then asked to set up a phone.
- 5 wrong codes means a 15 minute wait. If you didn't type them, change your password.
- The BtB widgets on an Android phone need letting in: More › Sign-in code › BtB widgets › Let in. This lasts 90 days too.

### The BtB widget on an Android phone (29 Dec 2026)
- The small BtB app (white icon) puts BtB on your phone's home screen: the next game, what needs you, today's and tomorrow's shifts and bookings, and buttons to open the app's pages.
- Scroll down past today to see tomorrow. Once today's shifts and games are over, tomorrow moves to the top, and the dark bar shows tomorrow's first game.
- It updates about every 15 minutes, though the phone can make it wait to save battery. The top always shows the day and time it last updated, like "Updated Tue 10:22am".
- If it's more than an hour old, or from another day, an amber OUT OF DATE bar shows. Tap the bar, or the round arrow, to update it. A small "Updating BtB…" box shows, and it tells you if it couldn't.
- The next game shows its start time. There is no countdown, because a phone can stop redrawing the widget and leave an old one showing.
- If it keeps falling behind: press and hold the BtB icon, tap Widget sign-in, and look at Phone check. Tap Battery setting, then Battery, and choose Unrestricted. If the arrow does nothing at all, open the BtB icon once, then try the arrow again.

### Add a job icon for your phone (3 Jan 2027)
The quickest way to put a to-do into Task Hub when you think of one away from work. It's its own icon on your home screen: tap it, tap the box, type, and press Add or the tick on the keyboard. The microphone on the phone's keyboard works too, so you can say it.
- On an Android phone: open www.btbescaperooms.co.nz/add/add_job.html in Chrome and press Put this on my home screen. If that button isn't there, tap ⋮, then Add to home screen. If you're signed in to the BtB app on that phone in Chrome, you won't need to sign in again.
- On an iPhone: open the same address in Safari. Tap Share (tap ••• first if you can't see it), then Add to Home Screen, then Add. Open the new icon and sign in there. An iPhone keeps a separate sign-in for each icon, so do this once.
- Owners: it always starts on Me, any time, which only the owners can see. To change it, tap Joolz (or Keren), Both of us, or Staff, and then a name if it's for one person. The line above the Add button says who will see the job: purple for owners only, yellow when staff can see it. It goes back to Me after every job, so a job can't go to staff by mistake.
- Staff: a job you add is for all staff, the same as Add in Task Hub.
- When: Any time, Today, Tomorrow or Pick a day.
- Who gets told: only a person you pick by name, if their Jobs & problems alerts are on. A job for Both of us, or for all staff, sends no alert. It just shows in Task Hub.
- The top of the screen turns green with a ✓ once the job is in Task Hub. Undo is in the list underneath.
- With no signal the top turns amber and says Not in Task Hub yet. The job is kept on your phone and goes in when there's signal and the icon is open, or when you press Try now. It can't go in twice.
- For notes, photos, repeats or a room, use Task Hub.
- To try it without adding anything real, put ?practice on the end of the address.

### Picking a time
- Every box that asks for a time shows it as a button with a clock, e.g. "🕑 2:30 PM". Tap it to open the time picker.
- Tap the hour on the round clock, choose AM or PM, then tap 00, 15, 30 or 45 for the minutes. For any other minute, tap the minutes box and type it.
- Where a date goes with the time (timesheets, missed shifts, incident reports), the picker has a Date box at the top. Change it when a late shift finished after midnight.
- Set saves the time; Cancel leaves it as it was. Boxes that can be left empty have Clear.
- "Suggest a time" on a customer's time request uses the same picker.
- Some times are still chosen from a list: the Roster week plan and My week From / To, and slot buttons such as Quick book's game times.

### The app keeps itself up to date
- The calendar, POS, front desk, Task Hub, Staff Portal and Clients show a Reload bar at the bottom when a newer version is live. Tap Reload when you're ready; it never reloads by itself. Pages open quicker since January 2027 because a phone or computer now only downloads what has changed.
- Times show the same way on every page, like 2:30 PM, and saving shows "✓ Saved".
- On iPhones, tapping a box no longer makes the page zoom in.

## Calendar and bookings (BtB App)
- Staff logins have a Jobs to do box at the top of the calendar when there are to-do jobs for them or for anyone (29 Dec 2026). Tap the circle to tick a job done (Undo shows for a few seconds), "I'll do it" to put it in your name so nobody else starts it, or the job's name to open it. Owners' and admins' calendars don't have it.

### Calendar
- Pick a day to see its bookings. Bookings at the same time are grouped under one time label.
- Each day has a teal header; today has a dark bar on the left.
- Booking cards show the game, time, customer first name, players, game master, tags (Birthday, Corporate…) and a payment badge.
- Payment badge: "Paid", or a red "$X owing". Part-paid bookings also show "✓ $35 paid". Tap the red badge to open the POS on that booking, on Ready to pay. A Voucher button is there too.
- Room tags on today's cards: red "Not reset" / green "✓ Reset", red "Not set up" / green "✓ Set up". Tap a red tag to open that room's checklist.
- "▶ Run game" shows from 30 minutes before a game until it ends; it opens the game in Control Room.
- Waitlist requests show yellow with a WAITLIST badge. Booking requests (waiting for a game master) show purple "🙋 REQUEST — finding a GM". Time requests show light blue "⏰ TIME REQUEST". Group requests show "👥 Group request — not confirmed yet".
- Hired-out games show as one "HIRED OUT" card with venue, drop-off and pick-up.
- Packages played here show as one PACKAGE card: customer details once at the top (tap "Customer details" to see phone, email and their note), then each game.
- Meetings and appointments show on the calendar too; people in a meeting count as busy for online bookings.
- Unfinished (abandoned) online checkouts are left off the calendar.

### The new look (from 26 Dec 2026)
- Press "New look" beside Calendar and Schedule to try it. To go back, press your initial at the top right, then "Old look". It's also at the bottom of More. Your choice is kept on that device, and each person chooses for themselves.
- Both looks show the same bookings. Anything you change in one shows in the other. It's all real, so a saved change is a saved change.
- Dates: tap a day, swipe sideways for the next week, or press "Whole month". A red dot means something new that day.
- Rooms today: a box for each room, with what's happening now and the games still to come. A room that needs a reset with a game booked before there's time for another says when it's free again, for example "Free after 12pm" for a 10:30 game and its reset (counted from opening, or from the day's first game if that's earlier). Tap a box for that room's games and checklists. Tap the small plus to quick book. Press "Rooms today" to close or open the boxes. The filter also shows which rooms are free at a time you pick.
- Tickets: one for each booking, written as game, then customer, players and game master. Finished games fold to one line; tap the line to open it.
- The 3 dots under the time open everything: call, text, email, POS, invoice, reschedule, change game, cancel, comments, game masters, tags, and all the customer's details and past games.
- "Reset done" and "Set up done": tap one if it isn't really done. Say what's wrong and who should fix it. They get a notification and the room shows as not done again.
- Search (the magnifying glass): type a page, setting, room, customer, phone number or booking.
- New, at the bottom: booking, package deal, meeting or gift voucher.
- The red number on Calendar counts new bookings you haven't seen and requests waiting for an answer. Press Calendar to go to each one.
- The red question mark asks for help: pick where you are and everyone at work gets an alert.
- Too big or too small? My view (your initial, then My view) has Size: Small, Medium or Big. It only changes your own screen.
- My view also has Full and Compact: Full shows everything, Compact shows less, or switch each part on or off. "Your buttons" chooses what's at the top, at the bottom and in More.
- In Compact, small marks replace words: $ is money (red owing, green paid, blue invoiced), the circling arrow is reset, the up or down arrow is set up, the yellow mark is a staff comment and the white mark is a customer's note. Tap one to see its words. The green $ says how it was paid, like "Paid by voucher".
- If your login only shows your own games, you see "My rooms" with just the rooms you're running.
- Settings still opens in the old look. Press Calendar to come back.

### Quick book
- Tap a game's icon on the calendar to see that day's open times. Each time has Walk in (book now) and 🔗 Link (email the customer a link locked to that game, day and time, or copy it to text them).
- "Any other time" lets you book or send a link for a time that isn't on the usual list.

### New booking (walk-in)
- Asks what the online form asks: name, phone, email, game, time, players (big − / + buttons), occasion (birthday name and age, hen/stag name, company, school and age group), escape room experience and whether they've played before.
- The heading shows the day it will be saved on, with "(today)" or a red "(past date!)" warning.
- Times that fit (The Cube): pick The Cube and a box shows the start times that fit that day, with "moved from 5:00 PM" on any that slid. Tap one to fill in the time. You can still choose any other time in the Time box (28 Dec 2026).
- Already a client? As you type a name, phone or email, matching clients from Clients show under the boxes. Tap "Use this client" and the booking goes on their record (a green box says so; "Not them" takes it off). Only staff see this list; the public booking page has nothing like it.
- Links the booking to the customer's client record (finds them by either email address or phone, or adds them). A name with no phone or email still makes a name-only client, so pick them from the list if they're already in Clients.
- Casual game masters (Own games): type the customer's name, phone and email, and the booking is added with a new customer. The app doesn't say if that person is already in Clients. An owner merges the two later (27 Dec 2026).
- Price is worked out for you and saved with the booking.
- "Deposit to ask for": blank = the standard $35 per game, 0 = no deposit. A deposit only counts as paid once you pick how it was paid.
- "Don't send confirmation email" tick.
- Played here or Hired out (venue, venue phone, game master goes or drop-off, hire price, travel fee, game master fee, drop-off and pick-up by us or the customer).
- A clash check warns you if the room (game plus reset time) is already taken. It's a warning, not a block.

### Package booking
- Package button: choose "Games going out (hire)" or "Here at BtB — rooms, VR, food & drink".
- At-BtB packages: several rooms, VR or café, each with its own time and players. Start them all at once, or one after the other with a gap ("With above" starts a game with the one above it).
- Add food, drink or extras (tick first): pick from Products like the POS; stock comes off.
- Prices work themselves out; "Show / change prices" lets you type over them; a typed price stays fixed.
- Hire packages: tick several hireable games, date, venue, game master and fee, drop-off and pick-up, travel. "Time not agreed yet" shows ⏰ CONFIRM TIME WITH CUSTOMER until you set it.
- The whole package is one bill in the POS.
- Can be started from a client (Package button on the client page).
- The same client search as New booking: type a name, phone or email and tap "Use this client".

### The booking ⋯ menu
- Call, Email, Customer details.
- Email (from 26 Dec 2026): opens the same email box as the customer's page, over the calendar. It goes from Beyond the Box, not your own mail app, and is saved on the customer's page. Nothing is sent until you press Send email. If your login can't email customers, it says to ask Keren or Joolz.
- Reschedule (date and time, with the clash warning). For The Cube it also shows the times that fit on the day you pick (28 Dec 2026).
- Cancel booking (optionally emails the customer, noted on their client record). **Why?** is optional and only staff see it: it's kept in the staff comments and shows in Reports › No-Shows & Cancelled.
- **What happens to their deposit?** shows in the Cancel box when a deposit has been paid (owners, admins and managers, 29 Dec 2026):
  - **Decide later**: nothing changes yet. This is already picked. Reports says "Not decided yet" until someone chooses.
  - **Move it to their next game**: pick the date they need to book by (it starts a month on). The deposit goes on their next confirmed booking by itself, whether they book online or you make it.
  - **Move it now**: to a game they've already booked.
  - **BtB keeps it**: they've lost their deposit. It's marked with who and when, and never goes on another game. If you're emailing them, there's a tick to tell them so. It starts unticked.
  - If you tick to email the customer, the box shows the extra line their email will say about the deposit.
  - Cancelling a hire asks the same thing in its own box.
  - Other staff see that there is a deposit, and that Keren or Joolz can choose what happens to it.
- Change game / split rooms: change to another game (price recalculated), or split into two linked rooms with their own game, players and start time.
- Add to this group: when a group wants something extra (like VR Hour after their game), this opens New booking for the same client and day, starting when their game ends, with the same players, a $0 deposit and no confirmation email (all can be changed). Pick what they're adding and save. Both bookings are linked, so POS shows one bill.
- Edit details & prices (hire cards): each game's price, game master fee, travel, venue, drop-off/pick-up, extra charges.
- Go to POS, Open in Control Room.
- Confirmation email: preview, then Send (also re-sends).
- Hired-out games: the email shows the venue, how the game gets there and back with the times, whether a game master goes, and the note about the time. Anything you leave blank on the booking is left out, so check the hire details first. If the group also plays at BtB, the email has a part for each (28 Dec 2026).
- Invoice: opens or makes the invoice for this booking.
- Add to game wishlist (opens the wishlist form filled in with the customer's details).
- Waitlist cards: Confirm booking, Remove from waitlist.
- Time requests: Accept (checks the room is free, confirms and emails), Suggest a time (emails another time), Decline (cancels and emails). If no email was given, you're told to call or text them.
- Booking requests: tick a game master to accept (confirms it, puts them on the roster and emails the customer).
- Tags, game masters, notes, Done tick and No-show: each saves on its own, on top of the latest copy.
- Sharing a game (29 Dec 2026): tick two or more game masters on an escape room and you can choose who does the Welcome, the Room and the Debrief, and who takes over the room and when. The booking then shows three boxes, with your own parts in blue. Press a name again to clear that part. Leave it alone and everyone ticked counts for the whole game, as before.
- Someone ticked with no part shows as "Also on" (someone watching, for example), and still counts for the whole game.
- Owners and managers see a note if someone isn't ticked for that part in Training. It's only a note, it doesn't stop you.

## Clients

### Clients list (computer: Clients; phone: Client Inbox)
- Search and filter by status and source. Each client shows coloured status badges; a client can have several at once.
- The app puts Booked, Awaiting payment, Deposit paid and Fully paid on clients by itself from their bookings, and takes them off after the booking day once paid. "from bookings" shows beside these. Statuses you tick by hand stay.
- Gift voucher statuses change by themselves when a voucher is paid, whoever marks it paid (POS, front desk with a PIN, or Claude recording a bank payment): "Voucher sent - awaiting payment" becomes "Voucher paid for & sent". "Awaiting payment" becomes "Fully paid" if the voucher hasn't been emailed yet, then "Voucher paid for & sent" once it is. Nothing changes while the client still has another voucher waiting for payment. Mark unpaid puts the awaiting payment status back (22 Dec 2026).
- Clients with the same company are grouped.
- Customers who may be in twice (owners, 27 Dec 2026): a note at the top of the BtB App and Clients says how many. Press Check to see the two records next to each other. Same person: tap the details to keep, press "Same person: merge", check the summary, then "Yes, merge". Everything from both goes on one customer, and a different phone or name is kept in the notes. Both email addresses are kept: the one you tap goes first and the other goes in Second email (29 Dec 2026). "Not the same person" stops the app asking about those two. Later hides the note for today.
- A merge can be undone for 30 days: press Check (or Recent merges) at the top of Clients, then Undo.
- **Deposit from a cancelled game** (computer, phone and full profile page, 29 Dec 2026): shows when a client has a deposit on a cancelled booking, one waiting for their next game, one BtB has kept, or one that has moved. Owners, admins and managers can change the date, put it on a booking now, or press **BtB keeps it** when they've lost it. This works for bookings already cancelled, and can be changed later (**Not decided yet** puts it back). If they don't book in time it says "not used", the money stays with BtB, and Give them longer sets a new date.
- When you make a booking for a client with a deposit waiting, the form says so. Leave "Deposit paid?" as Not paid yet, and the deposit goes on when you save.
- It doesn't move by itself onto a booking that already has a deposit paid, costs less than the deposit, is still a request, or is for a day that has gone. It waits for the next one, or you can put it on a booking yourself.
- The deposit keeps the day it was really paid, how, and the bank reference. A staff comment on both bookings says where it went. It's only ever counted once.
- New client form.

### A client's page
- Tappable phone and email, and buttons: Book, Package booking, Voucher, Profile.
- To-dos at the top (with when and how they came in). Tick, assign or edit them; Clear to-dos.
- History: emails, calls and notes, newest first, one line each; tap to open the full email. Booking emails, vouchers and invoices sent from the app are logged here too.
- Quick-add a note.
- Bookings card (every booking and total booked; tap to open that day). Invoices card for admins and managers (status, overdue, owing).
- Customer emails that come in show here and alert the owners.

### Two email addresses for one client (29 Dec 2026)
- Some people use more than one email address. Open the client, press Profile, type the other one in **Second email** and press Save changes. The New client form has the box too.
- Emails from either address land on the same client, so a second "Unknown" client isn't made. Bookings and forms on the website find them by either one too.
- Booking confirmations and other emails the app sends by itself go to the first address. If they book with their second address, that one becomes the first, so the confirmation goes where they asked, and the other is kept as the second.
- When you email a client with two addresses, a To list lets you pick. Reply on one of their emails picks the address they wrote from.
- To swap them round, type the second address in the first box and press Save changes. The old first one moves to Second email. If you empty the first box, the second address moves up.
- Someone who writes in for the first time is now added with the name on their email, not "Unknown", when their email has one.

### Past customers and the code lock (from 26 Dec 2026)
- A past customer is someone with no booking in the last 30 days or coming up, who wasn't added and sent no message in that time, and has no open to-do. Nothing about them is deleted.
- Once the lock is on, their name, phone, email, messages and old booking notes are hidden. Their old games stay on the calendar and in Reports, with every figure, as "🔒 Past customer".
- Only Keren and Joolz can open them. Press Unlock at the top of Clients, type the 6 numbers from your authenticator app (the entry is called "BtB app", or "BtB past customers" if you set it up in December), and they stay open on that device for an hour. "Lock now" closes them sooner.
- They open again by themselves when they book or get in touch. If you're taking the booking, type their exact phone or email: the app finds their record and doesn't make a second client.
- If you see "This is a past customer, so they are locked", check the phone or email you typed, or ask Keren or Joolz.

### Setting up your code (Keren and Joolz)
- This is the same code as the sign-in code (see The 6-number sign-in code). Setting up either one does both.
- Open Clients and press "Set up my code" at the top. Do it on a computer, so your phone is free to scan the square.
- In your authenticator app press +, scan the square, then type the 6 numbers it shows. On the same phone, use "Tap here to add it" instead.
- Then press My devices › Add a device and do the same on a tablet or second phone, in case you lose the first one.
- 5 wrong codes means a 15 minute wait. Never share the square or a code with anyone.

### Sending an email to a client
- Start from the client's page, or press Email in a booking's 3-dot menu. Both open the same box. Pressing the email address at the top of the client's page opens it too.
- Pick a template, or tick paragraphs to build a message. A ticked paragraph goes where your cursor is.
- First name, game, date, time and players fill in from the client's next booking. It won't send while a field is still blank.
- Save sets of ticks as ready-made emails. Owners and managers can edit the paragraphs.
- Manage templates (computer Clients page).

### Sending photos to a client (30 Dec 2026)
- Under the message, press Add photos and pick one or more from your phone or computer. On a phone or tablet you can also press Take a photo.
- Up to 8 photos can go in one email. Press the ✕ on a photo to take it off before you send.
- The app makes big photos smaller by itself, so they send faster. It also leaves out the hidden details a phone keeps, like where the photo was taken.
- Type a subject and a message, then press Send email. The photos go as attachments. If it doesn't send, your message and photos stay there so you can try again.
- Afterwards the email on the client's page says how many photos went. Open the email to see them, and tap one to see it large.
- Only people who can see that client's messages can see the photos.
- If the app says a photo couldn't be opened, it's probably in a format called HEIC. Send a screenshot of it instead, or turn HEIC (high efficiency) pictures off in the phone's camera settings.

### When an email address is wrong (28 Dec 2026)
- Stray spaces come out by themselves, for example "sam@ gmail.com" becomes "sam@gmail.com". It works on the website forms, on every email box in the app, and when the app saves or sends.
- The app never guesses at a different address. If someone types a name in front of their email, or leaves the end off, it's left as they typed it and the app says it looks wrong.
- On the client's page, a yellow box says "This email address looks wrong" and why. Type the right address in the box and press Save address. The Clients list shows "Looks wrong" beside the address too, and so does the email box on the calendar.
- If an email doesn't send, the app says why and keeps your message. If the address is the problem, correct it in the box under your message and press "Save address and send". You don't need to refresh or type it again.
- If you type an address that looks wrong on a new booking, a client or a staff member, the app asks before it saves.
- Not sure what the right address is? Ring or text the customer.

### Reminding someone to pay for a gift voucher
- Open the client, tap Email and pick the template "Gift voucher payment reminder".
- If the client has a voucher that isn't used yet, a "Voucher details from" box shows. Vouchers not paid yet come first. Pick the right one.
- The voucher's code, amount, what it is, who it's for, the date it was asked for and the buyer's first name fill themselves in, with the bank account and the voucher code as the reference.
- Read it over, change anything you like, then Send email. It's saved on the client's history.
- These fill-ins work in any template or paragraph too: {{voucher_code}}, {{voucher_amount}}, {{voucher_what}}, {{voucher_for}}, {{voucher_date}}, {{voucher_buyer}}.

## POS (point of sale)

### Selling (the sell screen)
- Big category buttons, product tiles with price and stock, the sale on the right with − / + and a big total. On a phone, a teal bar at the bottom opens the sale.
- On a phone, POS is a little smaller than it used to be, so more fits (from 29 Dec 2026). Computers and the front desk screen are the same size as before. If your phone is set to bigger text, POS follows that too.
- Variable-price items ask for a price. Sold-out items are greyed (Hide sold out tick).
- Under the total: Use voucher, Money off, Add money.
- Money off asks "Who is giving this?": tap your name and type your 4-number PIN. It's recorded on the sale.
- Pay: Eftpos, Cash (shows the change), Split between people, Other ways (Stripe, bank transfer, invoice).
- Email a receipt (tick and type the email). Add comment (saved with the sale; tick "Put on receipt" to print it).
- Booking payment: add a booking with money owing to the sale beside products.
- Invoice asks the invoice questions (name or company, contact, email, phone, PO, what it should say, how they'll pay, billing address) and adds an invoice request to the Invoices page.
- A double tap can't save a sale twice. A "Sale saved" screen confirms it.

### Bookings in the POS
- Bookings list (today first, search). Open one to see the price, deposit, payments and what's left.
- Players − / + changes what's owed and saves straight away.
- Which price Players − / + uses (from 26 Dec 2026): if the new group size has its own price on the price list, that price. If not, the price per person they booked at, even if the list has changed since. Example: The Cube booked for 4 at $35 each ($140) becomes $120 for 3, because 3 people have their own price of $40 each.
- If fewer people come than a voucher was for, the voucher's line shows only what it covers. Add the person back and it covers them again.
- Each game's line shows the price it was booked at, even if the price list has changed since. The lines on screen and on the emailed receipt add up to the total. (From 26 Dec 2026.)
- Record a payment, Deposit received (amount, date, method, bank reference), Give a refund (amount, how, reason).
- Ready to pay: type the amount, pick Cash, Eftpos, PoLi, Bank or Invoice, then Record. The big Back button is at the bottom of the screen. (Stripe isn't on this screen from 25 Dec 2026; it's still there for deposits, Split and shop sales.)
- Use a voucher: tap Voucher on Ready to pay (or the orange Use voucher tile). Type the code, or the buyer's or recipient's name, then pick it or tap Apply. From Ready to pay, it comes back there showing what's still owing. If nothing is owing, the green Fully paid box shows.
- A voucher on a package comes off the whole package and is shared over its games, so it can show as a line on more than one game. To take it off again, tap × on every one of those lines. To use a voucher on one game only, tap that game's name first.
- Split: each person pays their share or an amount, by any method, with their own receipt. Earlier deposits count as players already paid.
- Add a product, vouchers, money off (with your PIN), add money.
- Take money off a whole package: open the package and tap the red Take money off (whole package). Type the reason and the amount, tap Apply discount, then tap your name and type your PIN. It shows as one line on the package and on the receipt. Tap × on that line to put all of it back. It can't be more than the package's total. (From 26 Dec 2026.)
- To take money off just one game, or to change its players, tap that game's name on the package first.
- If you take off more than is still owing, it tells you how much the customer has paid over. To give that back, tap the game it names and use Give a refund.
- Group bookings and packages pay as one bill; "+ Add item" adds another room, VR or café.
- When fully paid, a green box offers to email the receipt. Receipts list every way it was paid.
- Every emailed receipt shows BtB's GST number (132-864-330), the GST included in the total (15%) and a line saying GST is included, so businesses can claim the GST back (from 23 Dec 2026).

### Who can email receipts and vouchers (from 21 Dec 2026)
- Owners, admins and managers can email receipts and vouchers from any device, and write their own Personal message on a voucher.
- Everyone else emails them from the front desk POS: it asks "Who is sending this?", you tap your name and type your 4-number PIN. A voucher email then uses the standard message (the Personal message box is grey and can't be typed in).
- On your own phone with a game master login, sending a receipt or voucher email says to use the front desk POS.
- Every receipt and voucher email is recorded in the Activity log with who sent it.

### Who can change money records (from 21 Dec 2026)
- Owners, admins and managers can change prices and products, mark a voucher paid, change its value, cancel it or mark it unpaid, make giveaway vouchers, change or delete a saved sale, and edit email templates. The database checks this, not only the screen.
- At the front desk POS, anyone can mark a voucher paid (Mark paid, or Paid now on a new voucher): it asks "Who took this payment?", you tap your name and type your 4-number PIN. The voucher's notes then say "Marked paid by (name) (staff PIN)". If you email the voucher straight after, it doesn't ask again.
- Game masters can still sell, change stock counts, save a voucher as Will pay later, use a voucher on a sale or booking (and undo that), and add notes to a sale.
- If something isn't allowed, the app says so in plain words, for example "Only owners and managers can change products and prices."
- Cash-ups are checked by the database with the PIN you typed, and saved under you.

### Gift vouchers (Vouchers tile)
- Issue a new voucher (by amount or by players), Activate when paid (amount, how paid, date paid, statement ref/comment), Mark unpaid, Cancel, Reinstate.
- Email the voucher; unpaid vouchers include a How to pay box. CC a second address.
- Attach design & send (upload a Canva design and email it), Resend design, Preview email, View design.
- If the address looks wrong, the app says so before it saves or marks anything paid. If the email doesn't send, a box says why, keeps your message, and lets you send it again (28 Dec 2026).
- Voucher codes only work once paid, and only once.

### Other POS tiles
- Waiver, Game Wishlist (QR code for customers, or fill it in on the tablet; the app draws the code itself), Trade Show items.
- Tap the clock for the Sales Snapshot: today, this week, this month or a date range, by category, with or without bookings.

## Front desk screen (14" touch screen)
- Big clock and today's games: on now (with timer), next up, later and done. Each shows time, game, first name and initial, players, game master and tags (Not reset, Not set up, Balance to pay, Birthday, Note). Paid badge on each.
- Tap a game for details. Private details (phone, email, money, notes) only show in pop-ups that close after 30 seconds.
- Count tiles: customer messages, booking requests, deposits not paid today, things to fix.
- Shifts today: who's working, with a green dot for who's on now.
- To-do jobs (29 Dec 2026): a list on the main screen, under the count tiles, whenever there are staff to-dos to do. It shows jobs that are due and jobs with no date ("any time"). Tap "I'm doing it" and your name so nobody else starts it, or Done and your name (Undo shows for a few seconds). Tap the job's name for its note. Jobs for a later day are counted as "coming up". Owners-only jobs never show here.
- Staff jobs: today's checklists (opens Task Hub) and the same to-dos (tick with who did it; Undo).
- Quick book: open times for today or tomorrow; opens the New booking form and comes back.
- Add to this group (in a game's pop-up): book an extra like VR Hour for the same group, on the same client and the same POS bill; comes back to the front desk.
- Take payment (only when money is owing) and Sell shortcuts (VR casual, Voucher, Board game, General sale, Open full POS); they come back to the front desk.
- Game lookup: search the shop's board games (price, RRP, stock, players, age, condition) and Sell.
- Cash-up tile (owners and logins with Cash-up ticked, which is the Front desk login). Tap your name and type your own staff PIN, so the cash-up is saved under you.
- Clock in / clock out.
- Privacy button shows just the logo and clock. Leave it by tapping the privacy code an owner set (or tap anywhere if none).
- Refreshes every 30 seconds. Has its own front desk login (owners can set it up from the banner).

### When there's no internet (29 Dec 2026)
- The front desk screen saves a copy of the bookings on that computer every 30 seconds while it's open: today and the next 7 days. "✓ Copy" at the top right means the copy is there (hold the mouse on it to see when it was last saved).
- If it can't connect, a yellow bar says "No connection. These bookings were saved at" and the time. Anything booked or changed since then isn't there. It keeps trying by itself, and says "Connected again" when it's back.
- You can still see each game's time, first name and initial, players, game master, tags, what's left to pay, the customer's note and staff notes. Tap a day along the top for the next 7 days.
- Quick book, Clock in, Game lookup, POS, cash-up and ticking jobs need the internet. They say so and save nothing. Write new bookings, payments and hours on paper and put them in later.
- Calls for help from the rooms don't show without the internet, so check on the rooms yourself. Room tags (Not reset, Not set up, Room ready) are hidden, because they can't be checked.
- Surname, phone, email, hire address, messages and booking requests aren't saved on the computer. If a customer is late and you need their number, ask Keren or Joolz: it's in the bookings email in the BtB Gmail.
- Only the front desk login keeps a copy. Signing out clears it, so don't sign out while the internet is down: you can't sign back in until it's back.

## Control Room (running a game)
- Opens on your own game that's on now or next; "← Change Session" picks another.
- Timer: Start, +/− a minute, Reset, End Game. ⏱️ All Timers shows every room at once.
- Big NOT RESET warning if the room wasn't reset after its last game (any day), with the reason if it was sent back.
- After the game: clues given (− / +), time taken, review status, group name for the photo, game master log and room notes. "Save & Complete Session" marks it done.
- Then it asks who's resetting the room: "I'll reset it now" (opens the checklist), "Someone else" (a person or anyone, sends them a phone alert), or "Later".
- Ask for help button.
- "Played before" shows the group's past games, times and clues, and the notes about them, so you can add a puzzle or an extra clue. Phone numbers and emails never show there. It's on the calendar's booking cards and the front desk's booking details too (from 26 Dec 2026).

### The game guide (from 30 Dec 2026: The Cube, Pirate Chest from 31 Dec 2026, and Sherlock from Jan 2027)
- In Control Room, open the booking and press **Open the game guide**. It opens over the booking and uses the same timer, so nothing you've typed is lost. **Back to Control Room** closes it.
- It's laid out for a computer. It works on a phone too, and a phone and the computer can have the same game open together. On a phone, a small view of their screen stays at the top as you scroll. Tap it to see it full size.
- On a phone the top has **Ask for help**, **+1 min**, **-1 min** and **More buttons**, with the clock, **Undo** and **Back** under them. More buttons shows Reset the box (or room) after the game, the customer's name and the usual game time. Swipe the row of sides to see the rest of them. Every puzzle open to them is listed under the picture: tap one for its nudges and its button. Items, how far they are, Look inside, quick messages and then the big copy of their screen are further down. The words are the same size on every phone, even one set to bigger words.
- The actual time is on the teal bar. The big clock is the game. **Click it once to start or pause the game.** It's yellow while it's stopped, and says so underneath. Double click it to swap between time left and time played, which is only on your screen.
- The box: orange parts are what they can do now, green is done, a dashed line is not yet. **Double click a box when they do it**, and double click it again to undo that. One click opens its details. The time is recorded by itself.
- **Rooms** (Sherlock): two big buttons sit over the photos, **First room** and **Second room**. Each says how many things they can do in there now, or Not open yet. Press one to see that room's photos and Look inside buttons. You can look at the second room before they get in. When you mark the step that lets them in as done, the guide moves to the second room by itself. Every puzzle's orange line says which room it's in, and **Show where it is in the room** takes you to the right room and photo.
- **Reset the room after the game** (Sherlock, from Jan 2027): Sherlock's own reset list from Task Hub, with a photo beside each group of jobs. It's one list, not a copy: the jobs, their words and their order come from Task Hub every time it's opened, and a tick in either place shows in both. Tick jobs one by one, or press Click when all of them are done. See the whole photo shows more of the room. To finish, press **Open this reset in Task Hub** at the bottom, then **Finished** there. That's what tells everyone the room is ready, and what reports anything that needs fixing. In practice you can look and tick, and nothing is kept.
- To change Sherlock's reset jobs, change the checklist in Task Hub (Checklists) as usual. The guide follows by itself: a job you switch off goes, and a new one joins the group it comes after. To change the photos, group titles or Please check notes, owners, admins and managers press **Edit the photos and notes** in the guide's reset. Set-up and shut down stay in Task Hub only.
- **What they can do now** lists every puzzle open to them, each with an orange title. Click the button when they've done it. If you missed one, click a later step and the earlier ones are ticked for you, marked as not timed.
- To mark a puzzle done, tick the white box on its orange line, or open it and press its button. Ticking Undo the 3 bolts (or any set of three) marks all three. To time them one by one, open it and press each one.
- **Undo last click**, beside Back, takes back a wrong click.
- **Look inside** scrolls up to and shows a photo of what's behind each door and drawer, what stays there and what they take out.
- **Items they should have**: click each one when they find it.
- **The teal bar** has the messages you need fastest: **Any time** (jumps to the quick messages), **Yes**, **No**, **Well done!** and **STOP**. One click sends one, with its sound: a correct sound, a wrong sound, a short tune and a siren. Click Yes or No again and the sound plays again, for a puzzle with several turns. To stop the guide's own sounds on this device, press **Stop sounds** under the small copy of their screen. The teal bar says so while they're off. It stops a siren that's playing too. Start sounds turns them back on. It doesn't mute anything else on the computer.
- Sounds play on the computer with the guide open, so if their screen is a TV on the same computer, set that computer's sound to come out of the TV. If their screen is on another device, tap **Turn the sound on** there once each time that page is opened, and allow a second or two. Players' own phones never make a sound.
- **Hint slides** (a computer only, button at the top): every hint for the game laid out like slides, puzzle by puzzle. Click one and it goes straight to the players' screen. A green edge shows which one is on their screen now. Nothing moves when you click. Find a hint searches them all, the list on the left jumps to a puzzle, and **Back to the box** returns. The same slides show inside each open puzzle. If you say a hint out loud instead, press **I said it**.
- **Time left** is always the first quick message and slide. Your button just says Time left. The players see how many minutes they have, and it keeps itself right for as long as it's showing.
- **Running and editing are kept apart.** While you run a game there are no edit buttons, and clicking a hint sends it. Owners, admins and managers press **Edit the guide** at the top (on a phone, under More buttons) to change hints, puzzles and photos, and **Finished editing** when done. While editing, clicking a hint opens it and sends nothing.
- **Any gamemaster can add a hint or picture clue** and keep it for next time. They can also reword the ones they added themselves: press **Edit my hints**, then Edit under it. Only owners, admins and managers can change anyone else's, or delete one. Everyone else presses Edit my hints, then **Ask to delete** under a hint. It stays until an owner, admin or manager decides: the Edit the guide button shows how many are waiting, and each has **Delete it** or **Keep it**. While editing, each hint says who added it (from 1 Jan 2027 on).
- In editing, every hint has **Edit** under it, the Gentle, Clearer, Nearly there and quick messages too. Change what the players see, and the title, which only staff see. Put back the first words undoes it. **Take this hint out** works on any hint, and the guide's own ones can be put back later. **+ Add a hint** is always there, for everyone.
- While you edit the guide, the page is pale purple. White means you're running the game.
- **Edit a hint**: the players' screen shows beside the words (above them on a phone) and changes as you type. Nothing goes to the real players' screen while you edit, but if that hint is on it already, pressing Save changes it there too.
- **Give this hint its own look or sound** (in Edit): its own font, size, colour, position and sound. For an Any time message, tick **Keep it on the teal bar at the top** to add it there, or untick it to take it off. Everything else stays as usual. A picture made in Canva suits a letter or a map, but its words can't be edited, searched or put in Excel.
- **Hints in Excel** (owners, admins and managers): press Edit the guide, then Hint slides, then **Download to Excel** (the button only shows while you're editing). The quick messages are at the top, under Any time. Change the words, or the title, which is the short name on your button. You can also add rows under the right puzzle, then press **Upload from Excel**. It works in Google Sheets too: download it from there as Excel first. You see every change before anything saves. A hint that isn't in your file stays, unless you tick it to take it out. The file gives the answers away, so be careful who you send it to.
- Nudges: each puzzle has a gentle one, a clearer one and one that nearly gives it away. Send it to their screen, or press I said it out loud. You can type your own, and keep it for next time: it shows as an extra button. On a computer, **Send** and **Send and keep** are beside the words Type your own nudge. Give one a short name if you like: you see the short name, players see the full words. Without a name the button shows the first few words. Every nudge adds one to Clues Given.
- Picture clues: add a photo to any puzzle and send it, or press Show them where to look, which lights up the right spot on a photo of the box.
- The answer to each puzzle shows in purple when you open it. It's only on your screen. Players never see answers unless you send them.
- Nudges and messages you type stay with that game, under Typed in this game, so you can send them again. When the game ends the guide asks **New nudges you typed: keep them?** Change the words or give one a short name, then press **Keep it** or **Don't keep it**. Kept ones show as buttons in every game. If nobody finishes the game in the guide, the same list is at the bottom under the times.
- Finishing the last step stops the timer and fills in Time Taken. Still press Save & Complete Session in Control Room afterwards.
- **Reset the box after the game** (button at the top): every reset job in order, each with a photo. The timer and other buttons are hidden while it's open, and the small Back button returns to the game. Orange still needs doing, green is done. Click each one when it's done. The ticks stay with that booking. The Cube's and Pirate Chest's resets in Task Hub (Rooms) open this same list with the same ticks, then asks the maintenance question. Press **Finished** there to mark the room as reset; the guide on its own doesn't.
- **Changing the steps and the reset list** (owners, admins and managers): open the game guide from any booking for that game, an old one is fine. What you change shows for everyone, every time that game runs, in Task Hub's reset too.
- To change a puzzle step: press **Edit the guide**, open the step and press **Edit this step**. You can change its title, where it is, how it works, the answer, the red warning, the Please check note and the button words.
- To change the order of the puzzles: press **Change the order of the puzzles** in any open step, or **Change the puzzles or their order** at the bottom of the guide. Move up and Move down change where a puzzle sits on the list. **Change what it needs first** decides when the guide offers it: tick what has to be done just before it, or nothing if they can do it from the start. A puzzle can't go above one it needs, and two can't wait for each other. The last step stays last. Steps already ticked in a game stay ticked. **Put back the first order** undoes it all.
- To change the reset list: press **Reset the box after the game**, then **Edit this list**. Each step then has Edit this step (words and photo), Move up, Move down, Add a new step after this one, and Take this step off the list. A step you take off is kept at the bottom, with **Put it back**. Press **Finished editing** when you're done.
- To add photos to a reset step: press **Edit this list**, then **Add a photo** (or **Add another photo**) on that step. To change or take one off, press Edit this step.
- **The photos of the box** (owners, admins and managers): press Edit the guide, then under the photo press **Edit the photos and their boxes**. **Add a photo** puts a new one on the list at the top: upload it, or use one that's already in the guide, like a Look inside photo. Give it a name and choose when it shows, from the start or after a step is done. For a game with rooms, also choose which room it's in. To swap a photo, or a card that says Photo needed, press **Edit this photo and its boxes**, then **Upload a different photo**.
- **Boxes on a photo**: open the photo there and press **Add a box**. Drag it into place and drag its bottom right corner to change its size. Then type the words on it, and choose which step it opens. Click any box to change its words, like Bolt. A photo can also be moved, taken off the list and put back.
- To change a name under Look inside, like Door W, or its photo: the same page, further down.
- To clear a Please check note: press **It's sorted. Clear this note**.
- After each change you can press **Undo** for a few seconds. **Put back the first words** in the form brings back what the guide said to begin with.
- If someone else changed the same step while you had it open, nothing is saved until you've seen their words and pressed Save again.
- The times for a game stay with its booking: open the booking again to see them.
- If the internet drops, keep going. Everything is kept on that device and saved when it comes back.

### Practising with a game guide (from 31 Dec 2026)
- For training, or just to look: open Control Room and, under the bookings, press **Practise The Cube**, **Practise Pirate Chest** or **Practise Sherlock**. No booking is needed.
- Everything works as it does in a game: the timer, ticking off puzzles, nudges, their screen and the reset list. An orange box at the top says it's practice. **Start the practice again** clears it.
- Nothing you do touches a real game. Times and clues aren't saved, a real players' screen never shows it, and Ask for help tells nobody.
- To see what players see, press **Open their screen in a new window on this computer**. Tablets and players' phones are only for real games.
- Owners, admins and managers can also change the guide from here, and those changes are kept for everyone. What anyone else changes is gone when they close it.

### The players' screen
- It replaces the PowerPoint. It shows your message or picture, and the timer.
- On the same computer: in the guide press **Open their screen in a new window on this computer**, drag it onto their screen, then press Fill the whole screen. It connects by itself, and messages still show if the internet is down.
- On a tablet or another device: open the address shown under Use a tablet or another device as their screen. It shows 6 numbers. Type them in the guide and press Connect it. It needs no staff login, and stays connected for the next games. Disconnect it takes it off. **Show this QR code full screen** makes the address easy to scan.
- On players' own phones: under Their screen, press **Show the QR code for players' phones**. It works in Practise too, with a code for that practice only, so you can try it or show someone. They scan it and see the same screen, for their game only. It stops when another game's guide is opened on that game, and after 12 hours. That page has no login, no menu and no links into the app.
- If a tablet is signed in to the BtB app, the players' screen says so first and offers to sign out, because players could otherwise open the app on that tablet. Don't sign in to the app on a tablet that players hold.
- Under their screen: **Clear msg**, **Hide timer** (or Show timer) and **Full screen**.
- Change how their screen looks: one background (a picture, or a video that loops with no sound), and the font, size, colour and position of the words and the timer. The timer can count down or up: change it here, or double click the timer on the picture of their screen. One click there starts or pauses the game. These stay for every game.
- **Choose a text area** (in Change how their screen looks): for a background with a space for words. Drag the box on the preview to that space, and drag its corner to size it. Words sit inside it, and get smaller until they fit. **Use the whole screen again** takes it off.
- **Change the text box** (in Edit for a hint, under the preview; on a phone, under the title): gives that one hint its own text box. Drag it on the preview, and drag its bottom right corner to size it. The words reflow as you drag. Press **Save** (at the top beside Cancel, or at the bottom) to keep it. **Done moving it** hides the handles, and **Move the text box** brings them back. **Use the same space as the other hints** takes the hint's own box away; until you save, **Bring my text box back** undoes that. **Not saved yet** shows at the top until you press Save. To start a new line yourself, press Enter in the words. For a small gap between paragraphs, press Enter twice: an empty line shows as half a line.
- **Make chosen words smaller** (under the words when you edit a hint): drag across the words, then press it. They show smaller than the rest, for example which padlock it opens. The app puts [small] and [/small] around them, which the players don't see. **Normal size again** takes them off. In Excel you can type those two marks yourself.
- **Chosen words: Colour, Font** (just under that): drag across the words, then pick a colour or a font. Only those words change. **Same as the rest** in either list takes it off. The marks use the names in the lists, for example [red] and [/red]. Only those names work.
- **Upload a new font** (owners, admins and managers): the last choice in each Font list, and a button under Change how their screen looks. Use a TTF, OTF, WOFF or WOFF2 file, up to 5 MB, and only a font you're allowed to use. Its name comes from the file name, so rename the file first if you want another name. It's then on the list for both games, for the words, the timer and single words. **Take ... off the list** hides it, and hints that use it stay as they are.
- **Line up chosen lines: Left, Centre, Right** (just under that): drag across the lines, or click in one, then press a button. Only those lines move, inside the text box if the hint has one. Press the same button again to put them back like the rest. The marks look like [right] and [/right]. A picture sent with the hint keeps its own layout.
- For a long message, tick **Fill the whole screen, not just my text area**. It's under each box you type in, and in Edit for a hint, once you've chosen a text area.
- Picture clues can show in the middle, full screen with the whole picture, or full screen edge to edge, which cuts the sides if the shape is different. Choose under the picture. It's kept for next time.
- A big background picture or picture clue is sent as a small copy, so it loads quickly when you're not at BtB. Your first background picture is kept. **No background (fastest)** leaves it off tablets and phones only. A video has no small copy, so choose No background if it's slow.
- Quick messages, like Well done and Keep going, go straight to the players' screen when you click them. You can type any message too, and keep it with a short name for your button. Hold the mouse over a button to read the whole message above it. Owners, admins and managers can press Edit the guide, then **Change the quick messages**, to change the short name or the words players see.
- Owners, admins and managers add a game's guide from its file: Add the game guide in Control Room, on a booking for that game. The Cube, Pirate Chest and Sherlock have one. The file can bring hint slides with it. They're only added to puzzles that have never had any of yours.

## Task Hub
- On a phone (Task Hub 2.14, 20 Dec 2026) it opens on big tiles with counts: Rooms, Today's jobs, To-dos, Issues, Health & safety, Given to you, History, Checklists and Settings (if you can edit checklists) and Cash-up (owners and logins ticked for it). Tap a tile to open it; Back at the top (or the phone's own Back button) returns to the tiles. On the tiles screen the top left goes back to the BtB App. Tap your initial (top right) for BtB App, Help and Sign out.
- Rooms (on a phone, and on a computer's Today page from Task Hub 2.19.0): round circles on a navy panel, like the clock-in screen, with the room's name, when its next game is and a button; the colour shows what it needs. Most urgent first: rooms that need a reset or set-up before a game (soonest game at the top), then resets with no game today, then ready rooms. Red ring = reset now, a game is within the hour. Orange = needs a reset before its next game. Yellow = needs a reset, no game coming today. Blue = set-up needed. Green = ready. Grey dashed = no reset checklist yet. When the room has a game coming up, the inside of its circle turns redder as the game gets closer (from when the last game in that room ended); the ring stays a plain border in the room's colour. When someone has started a reset or set-up, the circle shows who, for example "Jorja is resetting · since 2:01pm", so two people don't do the same room. The button under each circle does the main job: Reset (asks Quick reset or Full checklist; a reset already started carries on), Set up, or See checklist. Tap the circle for all its buttons (Quick reset, Full checklist, Give to someone; Set up; See checklist, Mark as not reset). On a computer, click the circle and its buttons open in a pop-up in the middle of the screen; click outside it to close it. From Task Hub 2.29.0 (29 Dec 2026) the circles are smaller, three to a row on a phone, so the rooms fit without scrolling and there's space for more games.
- Opening and Close of Day (Task Hub 2.29.0) sit at the top of the rooms panel, as they need doing once a day. Tap one to do it. Opening goes from there once it's done; Close of Day stays and shows who did it and when (tap it to see the checklist). On a computer they show there instead of in Today's jobs; on a phone they're in both. Finished ones are under Done today and in History.
- The big + (phone, bottom right; not shown on Rooms, History or Settings; on Health & safety it opens Report incident) opens New task: a new to-do with every option (what, notes, photo, due, repeats, days before, room, who, owners only), or switch the row at the top to Report a problem, Report incident or Start a checklist.
- On a computer Task Hub keeps the menu on the left and tabs at the top, and the rooms show as the same circles as on a phone (Task Hub 2.19.0).
- Today: today's checklists and jobs, with the rooms as circles (each room's reset/set-up state, most urgent first).
- Start a checklist: the groups start closed (Task Hub 2.29.0); tap one to open it, or type in the search box and whatever matches opens. Today's games are first (Set-up / Reset / Shut down), then other games, Opening & closing, Health & safety, Maintenance, Other, Owners' jobs (owners only). Starting carries on with an open copy instead of making another.
- Checklist items can be a tick, OK / Not OK, a choice, a number (big − / +), text or a photo. Some questions only show after a certain answer. A "Not OK", a low battery, or any of the choices you pick can raise an issue.
- Finishing a checklist closes other open copies of it.
- Room checklists for each game: a set-up before the game (it can still be ticked once the game is on); a reset after every game, the last one of the day too, which can be done straight away or left until before the room's next game (the room shows Not reset until then); and, for rooms with a shut down checklist, a shut down after the game when the room's next game is more than 30 minutes away, and always after the last game of the day.
- Mark room as not reset (what's wrong, who should do it).
- When reset, set-up and shut down are done (Keren's rules, Task Hub 2.23.0): a reset is done any time after the game, up to the room's next game. A set-up is done just before each game. A shut down is done straight after the game (or once the players have left), except between back-to-back games in the same room (next game within 30 minutes), when only the reset and set-up are needed. It can't be left until later.
- Taken as done: if a reset or set-up isn't ticked by the time the room's next game starts (its timer is started, or its start time has passed), the app takes it as done, because the game couldn't start without it. It then shows under "Who did these?" at the top of Today in Task Hub (the Today's jobs tile on a phone says how many need a name). These are done, they only need a name. Tap it, choose who did it, answer the maintenance question and add a note if anything needs mentioning. A shut down is never taken as done: it stays on the list until someone ticks it, even the next day.
- Which game a tick is for: each set-up belongs to one game, and the checklist says which ("for the 3:30 PM game"). Ticking it late, even after that game has ended, never marks the next game as set up. The same goes for a reset ticked late while the next game is on: the room still needs resetting after that game.
- Several games in a row in one room (Task Hub 2.34.0, 3 Jan 2027): only the set-up for the room's next game shows, and not while people are playing in there. The circle says "Game on now". Between games it asks for the reset first, then the set-up for the next game. With 30 minutes or less between two games it doesn't ask for a shut down. After the last one it does.
- If a game is added, and played, after you ticked a later game's set-up, that later game asks for its set-up again. The same goes for a game moved to another time or day. The earlier tick stays in History. If a team doesn't turn up and their game is moved or cancelled, a reset taken as done for it is asked for again.
- If a game finishes early, open Start a checklist and choose Reset or Shut down. It asks if that game has finished early. Press OK and the tick counts for that game, so it doesn't ask again at the booked end time.
- If nobody opened Task Hub until a game was under way, its set-up still shows under "Who did these?". If nobody opened it after a room's last game, the reset and shut down for that game show the next time it's opened (up to 3 days later).
- The calendar takes "Not set up" and "Not reset" off by itself when a game starts, including when its timer is started early in Control Room, and looks again every 2 minutes for anything ticked on another phone or computer.
- Skip questions & confirm done: every room checklist (set-up, reset, shut down) offers this next to Quick reset and Full checklist. It takes who did it from your login and asks only the maintenance question (one where Yes raises an issue) and a note. If you had already given an answer that raises an issue, that one shows too, so it isn't lost. If someone else did it, write their name in the box. On the front desk's shared login, write your own name (it must be filled in). A written name shows wherever the app shows who finished a list. Use it when the room is already done and you just need to record it.
- Stop here (in a room reset, set-up or shut down, Task Hub 2.17.0): if you can't finish, tap Stop here, say what's left and who should finish it (or anyone). Your ticks are kept. The room's circle then shows "Partly reset · Jorja" with a Carry on button (tap the room to see how many are done), and the next person carries on from where you stopped. A started reset with no ticks for 20 minutes also shows as Partly reset.
- History: every checklist done, who and when.
- Issues: maintenance problems, steps to fix, "✓ Fixed" (what was done and cost).
- Health & safety: incident register, hazard register, safety checks.
- Add a job (Task Hub 2.28.0, 29 Dec 2026): on To-dos, and for owners at the top of Task Hub on a phone. Type the job, tap Any time, Today, Tomorrow or Pick a day, and choose who it's for (Anyone, or one person, who gets a phone alert if theirs are on). Owners then press Add for staff, or Add for owners only. A job for a later day shows to staff on that day; a job with no date shows straight away. More options opens the full form with notes, photo, repeats and room.
- Staff see their to-do jobs at the top of Task Hub on a phone, and jobs with no date are on Today too. A to-do given to you is under Given to you.
- To-dos: one-off and repeating jobs, for a person, for everyone or owners only; tick with who did it; repeat makes the next one. A to-do can have a photo (Take or add a photo); a 📷 "photo" shows on its row and the photo shows when you open it. App & computer to-dos fold into their own section.
- Checklists: make and edit checklists (managers, admins and staff ticked "can edit task templates").
- Checklists in Excel (Task Hub 2.24.0, same people): Download to Excel gives you every checklist in one file, with a tab for each room and its set-up, reset and shut down together. Type over an item to change it, type in an empty row to add one, move whole rows to change the order, and choose No in Switched on to take one out. Leave the ID column alone. Upload from Excel then shows everything that will be added, changed, moved and switched off, and saves only when you press Save these changes. If a row is missing from the file, it asks you about it; nothing is deleted. If someone changed the same item in the app after you downloaded, it tells you. Download a fresh copy each time you start editing. The file shows padlock and login codes, so be careful who you send it to. Names of lists and when they are due are still changed in Task Hub.
- Raising an issue from a choice (Task Hub 2.26.0): a dropdown can raise an issue on more than one answer. In the checklist editor, tap ⌄ on the item and tick each answer. In Excel, put them in Raise an issue when the answer is, with commas between.
- Settings: areas and rooms.
- Cash-ups are recorded here too (owners and logins ticked for Cash-up). Tap your name and type your own staff PIN first, so it's saved under you.
- Photos are kept 90 days on checklists, a year after an issue is fixed; reference and incident photos are kept.

## Staff Portal

### Me
- Home: what needs you (tiles), your next shift, shifts offered to you (Yes / No / Question), open shifts to take, today's bookings, documents to read, and Message the managers.
- My week: your free times (add or change), your shifts and your games; Confirm my week. Owners see everyone's week, each in their own colour, and can resend the availability email.
- Copy to next week (in My week): copies the free times of the week you're looking at into the week after. It shows which days will change first, and nothing is copied until you press Copy. You can press Undo afterwards. Shifts and games are not copied. If you're an owner, free times on a Sunday or Monday open the booking page on those days too.
- Owners opening a closed day: when Keren or Joolz puts free time in My week on a day we're normally closed (Sunday or Monday), the booking page opens that day, but only for times inside that free time (a game must finish before the free time ends). The times are the usual ones from the nearest open day: Monday uses Tuesday's times, Sunday uses Saturday's. A casual's free time never opens a closed day. Days in Closed days (e.g. Christmas Day) stay closed.
- My hours: clock in and out, your timesheets, paid time (worked out from your rostered shift), pay summary; if you stay past your shift you're asked why.
- My profile: details, birthday (once), personal email, My PIN, My training (each game's running and reset level, and the parts you can do alone), Phone calendar links (My games; All bookings for owners; Add to iPhone; Make new links).
- My documents: staff manual, contract and other documents; tap "I've read and understood this".

### Shop
- Game wishlist: customers waiting for a game to come in.

### Team (owners, managers, admins)
- Roster: week view on a computer, one day on a phone. Free times (green), shifts (blue), bookings and open shifts per day. "Needs cover" lists bookings with no game master and who is free and trained. Groups: Owners, Contractors, Staff, Not rostered (tap a title to hide or show).
- Add a shift from the Shift list: tap any day's header (it has a plus sign), even a closed day. Create shift opens with that date filled in, and anything you had already typed stays. "Back to Thursday 31 December" (next to Create shift) takes you back to that day in the list.
- Change a shift from the Shift list: tap the shift (or its Edit button) to change who, the day, the times or the notes, then Save changes. They get a phone notification. Unassign, Add slot and the bin on the card work as before. An offered shift opens its offer instead.
- Every shift has a tick, "Store open when no games are on", already ticked. It is used for the store hours at the top of the website. Untick it, when you add the shift or later, if the store stays shut for that shift. The shift then shows "Store stays shut". Changing only this tick doesn't send staff a message.
- A shift for several people ("2 of 2 filled"): tap the shift's time to change the day, times or notes for everyone, or tap one name to change only that person. If their times end up different, they show as separate cards.
- A shift "Added from your game bookings": once you change it by hand it stays as you set it and no longer follows the booking. If the game moves or is cancelled, change the shift too. If the booking is changed later, the app adds a shift only for a game yours doesn't cover. Finishing a little before the reset ends doesn't add one (29 Dec 2026).
- A shared game shows each person only their own part and times, so someone taking over at 2pm isn't flagged from 1:30pm. The welcome counts as the first 15 minutes and the debrief as the last 15.
- Create shift: give it to someone, post it as open, or Ask them first (they get an email and phone alert with Yes / No / Question; tick "Send a copy to me"). "✕ Said no" notes stay on the roster.
- Nobody can have two shifts that overlap. If the person already has one that day, the app says so; tap that shift and change it. If it's an owner's shift made from their bookings, yours takes its place (29 Dec 2026).
- Tap an offered shift: Ask again with a note, Offer to someone else, Post as open, Delete.
- Waiting for you: group requests to confirm.
- Owners' own shifts are made from their game master bookings automatically (30 minutes either side). In a shared game the shift covers only their own part, with the 30 minutes added only at the start or end of the game.
- Unfinished (abandoned) bookings never ask for a shift.
- Timesheets: On now (who's clocked in, due, late, no clock-in, done), This week grid (approve per person, Pay or Don't pay extra time, add hours), Invoice check (rostered vs clocked vs paid, GST for registered contractors, CSV and print). Void or delete a timesheet, override paid hours.
- Staff: People (Owners, Contractors, Staff), Add staff member (also makes their login), staff details (pay rate, job type, GST registered, hire date, PIN reset), Training (by person, or everyone at a glance; Running the game and Resetting levels, and Can do alone: tick Welcome, Room or Debrief on each escape room. Trained and Can supervise cover all three).
- Logins & access: one grid of every login and page; roles (Game master, Front desk, Manager, Admin and your own); ⋯ for New password, Archive, Bring back, Block, Delete.
- Documents (owners): add, replace, archive, see who has read each one, ask to read again.

## Reports (owners and managers)
- Date buttons: Today, This week, This month, Last month, This year, or your own dates. Under them it says which dates you're looking at and when the figures were read.
- Reports keep themselves up to date: once a minute while open, and when you come back to the page (say, after taking a payment in POS). Refresh now does it straight away.
- If part of a report doesn't load, a red banner says which part and that totals may be too low. Tap it to try again.
- The reports: Revenue Overview (bookings, shop sales and gift vouchers), Who Owes Money, Payment Methods, Products Sold (with Sales with comments), Bookings List, By Day of Week, By Time Slot, Occasions, No-Shows & Cancelled, Customer List, Booking Sources, Bookings per GM, Voucher Summary.

### What the payment words mean
- **Paid in full**: nothing left to pay. **Paid by voucher**: a gift voucher covered it all.
- **Deposit paid**: only the deposit is in. The Owing column shows the rest.
- **Part paid**: more than the deposit, or some of the group have paid.
- **Not paid yet**: nothing recorded, and the game is today or later. **No payment recorded** is the same for a game that's been.
- **Invoice sent, not paid**: waiting on an invoice.
- **Booked**, **Played** and **Past game** (its day has gone, but nobody marked it as played) are about the game, not the money. (Reports used to say "confirmed", which only meant the booking was definite.)
- **Card in person**: the customer picked "Card or eftpos in person" when booking. It used to say Stripe. No card payments are taken online.

### Who Owes Money
- One list of every game and gift voucher with money still to come in, whatever the date. It took the place of Outstanding Balances and Who to Chase on 29 December 2026. For what's owing in a set of dates, use Revenue Overview.
- Each line has when they booked, the price, what's paid, what's owing, what to ask for now, and their phone and email. The groups, in order:
  - **Played, not fully paid**: the game is over and there's still money owing.
  - **Chase now**: nothing paid, and they booked 2 or more days ago or are playing today or tomorrow.
  - **Just booked**: nothing paid yet, but give them time.
  - **Invoice sent**: with what the invoice asks for and its number.
  - **Paying in full on the day**: no deposit expected.
  - **Deposit or part paid**: the rest is due on the day.
  - **Played over 30 days ago**: closed until you press Show. It goes back a year. If one was paid at the time, record the payment on the booking and it drops off.
- **No deposit, paying in full on the day**: tick this on a booking when you aren't expecting a deposit. It moves to its own group, the front desk stops counting it as a deposit owed, and a staff comment says who ticked it and when. Untick it to expect the deposit again. On a game with an invoice, ticking it doesn't change the invoice. It isn't there for gift vouchers, or once something is paid.
- A booking made with the deposit set to 0 is already ticked. One with the deposit left blank asks for the usual deposit.

### Everything about one booking
- Tap a booking in Revenue Overview, Who Owes Money, Payment Methods, Bookings List or No-Shows & Cancelled.
- It shows the price, extras and money off, when and how the deposit and the rest were paid (with bank reference and who recorded it), the voucher, the invoice and when it was sent, comments, emails, their other bookings, and what happened in order: players added or taken off, price changes, moves, gamemaster changes and who did it.
- Who changed what has been kept since 14 December 2026, and only owners see it. Changes before then weren't kept.
- **For Xero**: says 182 Sales - Corporate when something on the booking shows a company or group (company name, Corporate tag, team building, or who the invoice is to), and what that was.

### Products, occasions, no-shows
- Products Sold is grouped by kind, like POS: Escape rooms, VR Hour, VR casual, Board games, Food & drink and so on. Tap a kind to see its items, or Show every item. The total is the same as Revenue Overview's.
- Occasions: the charts leave out bookings with no occasion. They're still in the table.
- No-Shows & Cancelled: show both, only no-shows or only cancelled. It says when they booked, when they cancelled and how long before the game, why, and how many times this customer has cancelled or not turned up. "About" means the exact date wasn't kept. Tap one with no reason to add it.
- At the top of No-Shows & Cancelled, **Deposits waiting for a new game** lists who, how much and the date to book by. **Deposits BtB kept** and **Deposits not decided yet** give the totals for the dates picked. The Deposit column says if a deposit is waiting, was kept by BtB (who by and when), has moved (and to which game), wasn't used in time, or isn't decided yet. Tap the booking to change it (29 Dec 2026).
- Bookings List: Corporate only shows just the corporate ones, and the CSV has the Xero account beside them.

## Invoices (admins and managers)
- To do (customer invoice requests and drafts), Unpaid (with overdue), Paid, All.
- New invoice: find the customer, pick their booking or package, Deposit or Full, or other charges. Add items (games, hire, products).
- Note on the invoice (customer sees it) and a private note.
- Email, resend, edit, void. Record a payment received (statement ref/comment).
- Booking invoices are due 4 days after playing. Payments taken in the POS update the invoice by themselves.
- Customers get a link to view, print or save their invoice as a PDF.

## Receipts (admins and managers)
- New (Big and simple look, from 24 Dec 2026): one part at a time. 1 Photo (or Upload a PDF instead), 2 Shop and date, 3 Total and Paid with, 4 What was bought and its category (Split total evenly), 5 Notes. Tap Next to move on; finished parts fold into one line with Change. Save draft and Save receipt are always at the bottom.
- Category is per item: tap For resale, Props / room, Expense, Other or one that's been added. Tap + New on an item to add a new category; it's then on every item's list for everyone. For resale items go to the Check tab.
- GST isn't asked any more. GST already saved stays, and it's still filled in from the last receipt at the same shop.
- To change a saved receipt, open it from Receipts and tap Change on the part you want, then Done.
- Receipts: list with All / Drafts / Void and search (shop, item, category or note). Each item shows its added category.
- Check: price items bought for resale and add them to stock (or "Not selling").

## Activity log (owners)
- Settings › Activity log (card near the bottom, just above About): every add, change and delete by everyone, who and when, old → new. Filter by person, time, what and kind of change.
- Entries about locked past customers show only after Unlock. Every unlock is in the log too.

## Settings (BtB App)
- Top cards: Staff Portal, Control Room.
- POS settings: Products (add, export/import CSV, search, edit, stock, track stock, variable price, trade show), POS Categories, Surcharge.
- Booking & Enquiry: Tags, Statuses. To add a status, open Statuses, scroll to the bottom, type its name and an emoji, then tap Add.
- Initial Setup: Games (add, rename, price, players, icon, Live switch, hireable), Shift Times, Booking Config (hours, slot times, call-to-book cutoff, casual shift overrun, deposit), Pricing Presets, Page Text, Personalised, Logins & Roles, Training Levels, Email templates.
- Game photos: a photo or thumbnail you upload for a game (Games, then Photo or Thumbnail) is made smaller by itself, so pages open quicker. Nothing else to do. Photos of customers aren't touched: ones you email to a client go as ordinary jpg pictures anyone can open (1 Jan 2027).
- Booking Config: Save is at the top and stays in view. If anything has changed it says "Not saved yet", and the booking page keeps the old settings until you press Save. To open a day on the Closed days list, press Remove, then Save.
- Closing a day (a holiday or a one-off day): in Booking Config, under Closed days (holidays and one-off days), pick the date, type a name if you like (for example Christmas Day), tap Add day, then press Save at the top. The booking page then shows that day as Closed and nobody can book it online. Bookings you add yourself in the app aren't stopped (29 Dec 2026).
- Games > "On the booking page, customers can": choose Pick a time and book online, or Only ask about it (they send an enquiry instead). It shows for escape games that are Live. The Cube starts as Only ask about it.
- Games > Start times slide to fit: ticked for The Cube only. The Cube needs 105 minutes (75 to play, 30 to reset) but the usual start times are 90 minutes apart. When a Cube game is booked, the usual Cube time beside it moves just enough to fit. With a 6:30 PM game, 5:00 becomes 4:45 and 8:00 becomes 8:15. A time never moves more than 45 minutes, and it goes back by itself if the booking is cancelled or moved. Other games' times don't change (28 Dec 2026).
- What still can't be offered: if two Cube games are only 3 hours apart (like 3:30 and 6:30), another Cube game doesn't fit between them, so the time between shows Full.
- An escape room can also be booked online when nobody is free for the whole game, if someone rostered on is ticked to run that room (Staff Portal > Staff > Training > Can do alone) and an owner is there with one other room that's on, or starts within 30 minutes. The owner is put on the welcome and the other person on the room and the debrief (or the owner does the debrief too, if they aren't ticked for it). One group may wait a few minutes if both start together.
- A moved time needs a free game master for the whole game, like any other. On weekdays 8 PM and later is still a request, so 8:15 is too.
- Check booking slots says "moved from" under a time that slid. Tap it to see why.
- Games > Duration and Play time: Duration is how long the calendar holds. Play time (for example 60 to 75) is what customers see on the website, the booking page and their confirmation email. Leave Play time blank and customers see the Duration (28 Dec 2026).
- Games that can be hired out: Hire price is only the starting price, and staff can type over it on each booking. Tick "Use this game's price for 4 players" and it follows the game's price list. "Note about the time" shows on the booking forms and in the customer's email when the game is hired out (28 Dec 2026).
- Website > Room pages: tap a room to change its words and photos. When a room is linked to a game, the website takes Time, Players and Price from the game's settings, not from the Fact box. The price shown is the lowest price per person, with "From" in front ("From $35 per person"). The teal box shows what customers see and where to change it (28 Dec 2026).
- Pricing Presets: each price list shows its rows from the smallest group to the biggest. "What they pay" under it shows the price for each group size. Press Save when you've finished.
- Public pages & inbox: links to the booking page, gift voucher, game wishlist, Client Inbox, Front Desk, Escape Room Portable.
- Website: Reviews, Room pages, FAQs, Business details, Website photos, Website wording, Check booking slots.
- Today's line (Settings > Website wording, at the top) is the teal box near the top of the website: "Book escape rooms online 10:30am–5pm today" and "Store and walk-ins open 10am–2pm", with the date in the corner. It works itself out and changes by itself every day.
  - Online times: the day's first game time, to the last time people can still book online. Late in the day, when nothing can be booked online any more, that part goes.
  - Store hours: from the roster and the bookings. The store counts as open while someone on shift isn't running a game. It closes 15 minutes before a game and opens 15 minutes after. A stretch under an hour isn't shown, and neither is a day with nobody on. On-call shifts don't count, and neither does free time in My week: only shifts on the roster open the store.
  - To change it: turn it on or off, change the words, write your own words for today or say nothing today, or tap the pencil beside a day to set its store hours yourself. Then press Save. Your own words last for that day only.
- Finance: Reports, Invoices, Receipts.
- Errors and Activity log: two cards at the bottom, just above About (Errors for admins and managers, Activity log for owners).
- Errors: app problems from the last 14 days; Mark resolved.

## Plugs & cameras (owners, admins, managers)
- Turn smart plug sockets on and off; Watch live on a camera (stops after 10 minutes). Needs the Tuya cloud set up first.

## Customer pages
- Booking page (/book/booking_widget.html): by game or by date; Available, Request, Call us or Full; Sundays and Mondays show only when an owner has free time that day (see My week); waitlist (Notify me); group booking request; enquiries; gift voucher code; booking policy tick; Invoice me. If the page can't load the free times (it tries twice), it shows a red box asking the customer to refresh or call.
- If a customer's connection drops while the booking page is loading, it tries again by itself for up to about 25 seconds, and the times say "Checking which times are free" until they are in. If it still can't load, they see a Try again button with our phone number, or a form to send us their details (26 Dec 2026).
- If the booking page can't reach the app at all (for example the database is down), customers see "We're having trouble loading" with our phone number and a short form: name, phone or email, what they'd like to book, preferred date and time, players and anything else. The form doesn't go into the app. It is emailed to Keren, Joolz and the BtB Gmail, and the customer gets no email; their screen says we'll call or email to confirm and that the booking isn't confirmed until we do. So reply to the customer and add the booking in the app yourself once it's back. If the form can't send either, it asks them to email info@ or call us (29 Dec 2026).
- On the booking page, the phone's Back button goes back one screen (for example from Your details to the times) and keeps what was typed. After a booking is finished, Back starts a new booking.
- The deposit choice says "💳 Card or eftpos in person": no card payment is taken on the page.
- If a customer has a deposit waiting from a cancelled game and books in time with either of their email addresses, the last screen says the deposit is on the new booking, so there's no deposit to pay (29 Dec 2026).
- Voucher codes on the booking page: after 10 wrong codes in an hour, the page asks the customer to call us. If a customer calls about this, check their code in POS › Vouchers (21 Dec 2026).
- Messages from the booking page (enquiries, waitlist, asking for a time today) end with "🌐 Sent from the website form" in the customer's history, so you can tell they came from the website and weren't checked (21 Dec 2026).
- Spaces in a customer's email address come out by themselves on every form. If the address still looks wrong, the form asks them to check it before it sends (28 Dec 2026).
- Gift voucher request, Waiver (players sign before playing), Game wishlist, Invoice request and Invoice view (private links), Shift offer answer page (staff, from the email).

## Logins, roles and PINs
- Roles: Game master (own games), Front desk, Manager, Admin, Owner, and any role you add. Each role has page ticks and a database level (Own games, All games, Manager, Admin).
- Game masters on "Own games" only see bookings they run, made or were asked to run, and those customers.
- PINs: every staff member sets their own 4-number PIN in My profile; two people can have the same one, because your name is always picked first (27 Dec 2026); 5 wrong tries locks it for 5 minutes. The 3rd lock within a day, and any after it, lasts an hour, and Keren and Joolz get a Task Hub to-do saying whose PIN and on which login. An owner setting a new PIN for that person unlocks it straight away (27 Dec 2026).
- Where the staff PIN is asked for (you tap your name, then type it), the full list:
- PIN for money off in the POS, on a sale, a booking or a whole package ("Who is giving $… off?"), on any login.
- PIN for marking a gift voucher paid at the front desk POS (Mark paid, or Paid now on a new voucher: "Who took this payment?").
- PIN for emailing a receipt or a voucher from the front desk POS ("Who is sending this receipt?" or "…voucher?"), unless you're on an owner, admin or manager login. If you've just typed your PIN to mark that voucher paid, you aren't asked again for 2 minutes.
- PIN for a cash-up, on the front desk screen or in Task Hub, so it's saved under you.
- The PIN isn't asked for when clocking in or out (29 Dec 2026).
