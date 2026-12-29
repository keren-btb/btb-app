#!/bin/bash
# Runs on an Android emulator in GitHub: the widget before and after, with a pretend database and a pretend home screen.
P=nz.co.btbescaperooms.widgets; H=nz.co.btb.widgethost; OUT=$PWD/results; mkdir -p $OUT; L=$OUT/log.txt; : > $L
say(){ echo "[$(date +%T)] $*" | tee -a $L; }
adb root >/dev/null; sleep 3; adb wait-for-device
adb shell settings put global auto_time 0; adb shell settings put global auto_time_zone 0
adb shell setprop persist.sys.timezone Pacific/Auckland; adb shell cmd alarm set-timezone Pacific/Auckland
adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0; adb shell settings put global animator_duration_scale 0
adb shell svc power stayon true; adb shell input keyevent 82
clock(){ adb shell "TZ=Pacific/Auckland date $1" >/dev/null 2>&1; adb shell am broadcast -a android.intent.action.TIME_SET >/dev/null 2>&1; say "phone clock: $(adb shell date)"; }
texts(){ adb shell rm -f /sdcard/u.xml; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml 2>/dev/null | python3 -c "
import sys,re,html
print(' | '.join(html.unescape(t) for t in re.findall(r' text=\"([^\"]+)\"',sys.stdin.read())))"; }
shot(){ adb exec-out screencap -p > $OUT/$1.png; say "$1: $(texts)"; }
tapon(){ adb shell rm -f /sdcard/u.xml; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; XY=$(adb shell cat /sdcard/u.xml | python3 -c "
import sys,re
s=sys.stdin.read()
for m in re.finditer(r'text=\"([^\"]*)\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"',s):
    if sys.argv[1] in m[1]: print((int(m[2])+int(m[4]))//2,(int(m[3])+int(m[5]))//2); break" "$1"); say "tap '$1' at $XY"; [ -n "$XY" ] && adb shell input tap $XY; }
reqs(){ wc -l < /tmp/mock.log; }
net(){ if [ $1 = off ]; then adb shell svc wifi disable; adb shell svc data disable; else adb shell svc wifi enable; adb shell svc data enable; fi; sleep 6; say "internet $1"; }
host(){ adb shell am force-stop $H; adb logcat -c; adb shell am start -n $H/.HostActivity --es w "'$1'" >/dev/null; sleep 2; IDS=$(adb logcat -d -s BTBHOST | grep -o 'id=[0-9]*' | cut -d= -f2 | paste -sd,); say "$(adb logcat -d -s BTBHOST | grep bound | sed 's/.*BTBHOST.: //' | paste -sd' ')"; }
seed(){ adb shell run-as $P mkdir -p shared_prefs; echo "<?xml version='1.0' encoding='utf-8' standalone='yes' ?><map><string name=\"refresh_token\">r</string><string name=\"staff_id\">me</string><string name=\"staff_name\">Kim</string><boolean name=\"is_owner\" value=\"true\" /></map>" | adb shell "run-as $P sh -c 'cat > shared_prefs/btb_session.xml'"; }
allone="AllInOneWidgetReceiver:14,60,384,700"
halfhour(){ adb shell am broadcast -a android.appwidget.action.APPWIDGET_UPDATE --eia appWidgetIds $IDS -n $P/.$1 >/dev/null; say "Android's half-hourly redraw ($1)"; sleep 8; }
bucket(){ adb shell dumpsys battery unplug; adb shell am set-standby-bucket $P $1; say "phone's level for BtB: $(adb shell am get-standby-bucket $P)"; }
adb install -r host.apk >/dev/null; adb shell appwidget grantbind --package $H --user 0
rm -f /tmp/mock.log; touch /tmp/mock.log
for V in old new; do
  say "================ $V"; echo a > /tmp/phase; adb shell dumpsys battery reset; clock 122910222026.00
  adb uninstall $P >/dev/null 2>&1; adb install $V.apk >/dev/null; seed
  host $allone; sleep 20; shot ${V}_1_fresh; say "requests so far: $(reqs)"
  # tap twice within a minute, with something changed in between
  tapon "↻"; sleep 10; echo b > /tmp/phase; N=$(reqs); tapon "↻"; sleep 12; say "second tap: $(( $(reqs)-N )) requests"; shot ${V}_2_second_tap_soon_after
  echo a > /tmp/phase; sleep 65; tapon "↻"; sleep 12; shot ${V}_3_back_to_morning
  # the phone holds the app back, as for an app it thinks is unused
  sleep 60; bucket restricted; echo b > /tmp/phase; adb shell am kill $P; clock 122920582026.00; sleep 5; shot ${V}_4_evening_frozen
  N=$(reqs); tapon "↻"; sleep 3; adb exec-out screencap -p > $OUT/${V}_5a_just_tapped.png; sleep 25; say "tap while held back: $(( $(reqs)-N )) requests"; shot ${V}_5_after_tap_held_back
  bucket active; sleep 40; say "after the limit is lifted: $(( $(reqs)-N )) requests"; shot ${V}_6_limit_lifted
  # fully stopped
  adb shell am force-stop $P; sleep 3; N=$(reqs); shot ${V}_7_force_stopped; tapon "↻"; sleep 12; say "tap when force stopped: $(( $(reqs)-N )) requests"; shot ${V}_8_after_tap_stopped
  if [ $V = new ]; then
    clock 122910222026.00; echo a > /tmp/phase; adb uninstall $P >/dev/null; adb install new.apk >/dev/null; seed; host $allone; sleep 20; shot new_10_fresh
    net off; clock 122920582026.00; halfhour AllInOneWidgetReceiver; shot new_11_out_of_date
    tapon "OUT OF DATE"; sleep 2; adb exec-out screencap -p > $OUT/new_12a_updating.png; sleep 25; shot new_12_no_internet
    echo b > /tmp/phase; net on; sleep 5; tapon "Try again"; sleep 12; shot new_13_after_try_again
    net off; clock 123008002026.00; halfhour AllInOneWidgetReceiver; shot new_14_next_morning; net on
    adb shell am start -n $P/.SettingsActivity >/dev/null; sleep 3; shot new_15_phone_check
    clock 122910222026.00; echo a > /tmp/phase; adb uninstall $P >/dev/null; adb install new.apk >/dev/null; seed
    host "NeedsYouWidgetReceiver:14,60,184,190;NextGameWidgetReceiver:212,60,184,190;TodayWidgetReceiver:14,264,384,420"; sleep 25; shot new_16_small_fresh
    net off; clock 122920582026.00; for r in NeedsYou NextGame Today; do halfhour ${r}WidgetReceiver; done; shot new_17_small_old; net on
  fi
  adb logcat -d | grep -E "AndroidRuntime|FATAL|GlanceAppWidget|WM-|BtB" | tail -60 > $OUT/${V}_logcat.txt
done
say done
