# BtB Android app

A small Android app for BtB staff phones:

- The app icon opens the BtB web app (btb_app.html).
- Four home screen widgets: **Today at BtB** (today's and tomorrow's shifts and bookings), **Needs you** (deposits due,
  booking requests, customer messages, jobs), **Next game**, and **Quick open** (one tap to a page).
- Staff sign in once the same way as the BtB web app: first name (or login email) and password. Only the login session is kept on the
  phone, never the password. The widgets only show what that login is allowed to see.
- Widgets update about every 15 minutes (Android's shortest), or straight away with the ↻ button.
- They say when they were last updated, and show an OUT OF DATE bar after an hour without an update. They never show a
  countdown, because a phone can stop redrawing a widget and leave an old one on the screen.

## How it's built

GitHub builds it: any change in this `android/` folder runs `.github/workflows/android.yml`, which
puts the install file (`.apk`) on the repo's **Releases** page. Nothing here is copied to the website
by `deploy.sh`.

Signing: the key is made from the repo secret `BTB_SIGNING_SEED` by `tools/make_signing_key.py`
(the same phrase always gives the same key). Keep that phrase safe: if it's lost or changed, phones
must uninstall the app once before a new version will install. Without the secret, GitHub makes a
test build instead.

Version: change `versionCode` (add 1) and `versionName` in `app/build.gradle.kts` for each new release.
