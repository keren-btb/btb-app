#!/bin/bash
# Runs on an Android emulator in GitHub: the widget before and after, with a pretend database and a pretend home screen.
PART=$1
setsid nohup python3 mock_server.py >/dev/null 2>&1 < /dev/null &
P=nz.co.btbescaperooms.widgets; H=nz.co.btb.widgethost; OUT=$PWD/results; mkdir -p $OUT; L=$OUT/log.txt; : > $L
say(){ echo "[$(date +%T)] $*" | tee -a $L; }
adb root >/dev/null; sleep 3; adb wait-for-device
adb shell settings put global auto_time 0; adb shell settings put global auto_time_zone 0
adb shell setprop persist.sys.timezone Pacific/Auckland; adb shell cmd alarm set-timezone Pacific/Auckland
adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0; adb shell settings put global animator_duration_scale 0
adb shell settings put global hide_error_dialogs 1; adb shell am crash com.google.android.apps.nexuslauncher >/dev/null 2>&1; adb shell svc power stayon true; adb shell input keyevent 82
clock(){ adb shell "TZ=Pacific/Auckland date $1" >/dev/null 2>&1; adb shell am broadcast -a android.intent.action.TIME_SET >/dev/null 2>&1; say "phone clock: $(adb shell date)"; }
texts(){ adb shell rm -f /sdcard/u.xml; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml 2>/dev/null | python3 -c "
import sys,re,html
print(' | '.join(html.unescape(t) for t in re.findall(r' text=\"([^\"]+)\"',sys.stdin.read())))"; }
shot(){ if texts | grep -q "Wait"; then tapon "Wait"; sleep 2; fi; adb exec-out screencap -p > $OUT/$1.png; say "$1: $(texts)"; }
tapon(){ adb shell rm -f /sdcard/u.xml; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; XY=$(adb shell cat /sdcard/u.xml | python3 -c "
import sys,re
s=sys.stdin.read()
for m in re.finditer(r'text=\"([^\"]*)\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"',s):
    if sys.argv[1] in m[1]: print((int(m[2])+int(m[4]))//2,(int(m[3])+int(m[5]))//2); break" "$1"); say "tap '$1' at $XY"; [ -n "$XY" ] && adb shell input tap $XY; }
reqs(){ wc -l < /tmp/mock.log; }
net(){ if [ $1 = off ]; then adb shell svc wifi disable; adb shell svc data disable; else adb shell svc wifi enable; adb shell svc data enable; fi; sleep 6; say "internet $1"; }
idof(){ adb logcat -d -s BTBHOST | grep "bound $1 " | tail -1 | grep -o 'id=[0-9]*' | cut -d= -f2; }
host(){ adb shell am force-stop $H; adb logcat -c; adb shell am start -n $H/.HostActivity --es w "'$1'" >/dev/null; sleep 2; IDS=$(adb logcat -d -s BTBHOST | grep -o 'id=[0-9]*' | cut -d= -f2 | paste -sd,); say "$(adb logcat -d -s BTBHOST | grep bound | sed 's/.*BTBHOST.: //' | paste -sd' ')"; }
seed(){ adb shell run-as $P mkdir -p shared_prefs; echo "<?xml version='1.0' encoding='utf-8' standalone='yes' ?><map><string name=\"refresh_token\">r</string><string name=\"staff_id\">me</string><string name=\"staff_name\">Kim</string><boolean name=\"is_owner\" value=\"true\" /></map>" | adb shell "run-as $P sh -c 'cat > shared_prefs/btb_session.xml'"; }
allone="AllInOneWidgetReceiver:14,60,384,700"
halfhour(){ adb shell am broadcast -a android.appwidget.action.APPWIDGET_UPDATE --eia appWidgetIds $(idof $1) -n $P/.$1 >/dev/null; say "Android's half-hourly redraw ($1)"; sleep 8; }
fresh(){ clock 122910222026.00; echo a > /tmp/phase; adb uninstall $P >/dev/null 2>&1; adb install $V.apk >/dev/null; seed; }
uid(){ adb shell dumpsys package $P | grep -m1 -o 'userId=[0-9]*\|appId=[0-9]*' | cut -d= -f2; }
adb install -r host.apk >/dev/null; adb shell appwidget grantbind --package $H --user 0
: > /tmp/mock.log
V=${PART%_*}
if [ ${PART#*_} = a ]; then   # both versions: normal use, then the phone keeps the app's background work offline
  fresh; host $allone; sleep 25; shot ${V}_1_fresh; say "requests so far: $(reqs)"
  sleep 60; tapon "↻"; sleep 10; shot ${V}_2a_tap; echo b > /tmp/phase; N=$(reqs); tapon "↻"; sleep 10; say "second tap: $(( $(reqs)-N )) requests"; shot ${V}_2_second_tap_soon_after
  echo a > /tmp/phase; clock 122910222026.00; sleep 60; tapon "↻"; sleep 10; shot ${V}_3_morning
  adb shell svc wifi disable; sleep 6; U=$(uid); adb shell cmd netpolicy add restrict-background-blacklist $U; say "background internet blocked for app $U: $(adb shell cmd netpolicy list restrict-background-blacklist)"
  echo b > /tmp/phase; sleep 60; clock 122920582026.00; sleep 8; shot ${V}_4_evening_blocked
  N=$(reqs); tapon "↻"; sleep 2; adb exec-out screencap -p > $OUT/${V}_5a_just_tapped.png; sleep 20; say "tap while background internet is blocked: $(( $(reqs)-N )) requests"; shot ${V}_5_after_tap_blocked
  adb shell dumpsys alarm | grep -A3 -i appwidget | head -8 >> $L
  adb shell cmd netpolicy remove restrict-background-blacklist $U
elif [ ${PART#*_} = b ]; then   # both versions: the phone's "restricted" battery setting, and fully stopped
  fresh; host $allone; sleep 25; shot ${V}_20_fresh; sleep 60
  adb shell cmd appops set $P RUN_ANY_IN_BACKGROUND ignore; adb shell am set-standby-bucket $P restricted; say "battery setting Restricted; level $(adb shell am get-standby-bucket $P)"
  echo b > /tmp/phase; N=$(reqs); clock 122920582026.00; sleep 8; shot ${V}_21_evening_restricted; tapon "↻"; sleep 20; say "tap while restricted: $(( $(reqs)-N )) requests"; shot ${V}_22_after_tap_restricted
  adb shell cmd appops set $P RUN_ANY_IN_BACKGROUND allow
  adb shell am force-stop $P; sleep 3; N=$(reqs); shot ${V}_23_force_stopped
  adb shell am start -n $P/.LauncherActivity >/dev/null; sleep 6; adb shell am start -n $H/.HostActivity >/dev/null; sleep 12; say "after opening the BtB icon: $(( $(reqs)-N )) requests"; shot ${V}_24_icon_opened
  tapon "↻"; sleep 10; say "then a tap: $(( $(reqs)-N )) requests"; shot ${V}_25_tap_after_icon
elif [ ${PART#*_} = t ]; then   # tomorrow on the widget
  fresh; host $allone; for n in 1 2 3 4; do adb logcat -d -s BTBHOST | grep -q "ok=true" && break; sleep 5; adb shell appwidget grantbind --package $H --user 0; host $allone; done; adb logcat -d -s BTBHOST | grep -q "ok=true" || { say "TEST FAILED: the widget was never attached"; mv $L $OUT/${PART}_log.txt; exit 1; }; sleep 25; shot t1_morning; adb shell input swipe 540 1450 540 900 600; sleep 2; shot t2_morning_scrolled
  clock 122922392026.00; sleep 8; tapon "↻"; sleep 10; shot t3_evening; adb shell input swipe 540 1450 540 900 600; sleep 2; shot t4_evening_scrolled
  net off; clock 123007302026.00; halfhour AllInOneWidgetReceiver; shot t5_next_morning_no_internet; net on
  clock 122922392026.00
  host "NeedsYouWidgetReceiver:14,60,184,190;NextGameWidgetReceiver:212,60,184,190;TodayWidgetReceiver:14,264,384,420"; sleep 20; shot t6_small_evening
  adb shell settings put system font_scale 1.3; host $allone; sleep 15; shot t7_big_text
else
  fresh; host $allone; sleep 25; shot new_10_fresh
  net off; clock 122920582026.00; halfhour AllInOneWidgetReceiver; shot new_11_out_of_date
  tapon "OUT OF DATE"; sleep 2; adb exec-out screencap -p > $OUT/new_12a_updating.png; sleep 25; shot new_12_no_internet
  echo b > /tmp/phase; net on; sleep 5; tapon "Try again"; sleep 12; shot new_13_after_try_again
  net off; clock 123008002026.00; halfhour AllInOneWidgetReceiver; shot new_14_next_morning; net on
  adb shell am start -n $P/.SettingsActivity >/dev/null; sleep 3; shot new_15_phone_check
  S="NeedsYouWidgetReceiver:14,60,184,190;NextGameWidgetReceiver:212,60,184,190;TodayWidgetReceiver:14,264,384,420"
  fresh; host "$S"; sleep 25; shot new_16_small_fresh
  net off; clock 122920582026.00; for r in NeedsYou NextGame Today; do halfhour ${r}WidgetReceiver; done; shot new_17_small_old
  net on; adb shell settings put system font_scale 1.3; host $allone; sleep 20; shot new_18_big_text; net off; clock 123008002026.00; halfhour AllInOneWidgetReceiver; shot new_19_big_text_old
fi
adb logcat -d | grep -E "FATAL|Exception|GlanceAppWidget|WM-WorkerW|BtB " | tail -60 > $OUT/${PART}_logcat.txt
cp /tmp/mock.log $OUT/${PART}_mock.log; mv $L $OUT/${PART}_log.txt
pkill -f mock_server.py; say done; exit 0
