#!/usr/bin/env bash
set -x
mkdir -p ci-out
adb wait-for-device; adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0
timeout 120 adb install -r app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
timeout 60 adb shell am start -W -n org.steady.app/.MainActivity
sleep 10
adb exec-out screencap -p > ci-out/1-launch.png
for i in 1 2 3 4 5 6; do PID=$(adb shell pidof org.steady.app | tr -d '\r'); [ -n "$PID" ] && break; sleep 5; done
adb shell cat /proc/net/unix | grep -o "webview_devtools_remote_[0-9]*" | sort -u
PID=$(adb shell pidof org.steady.app | tr -d '\r')
echo "pid=$PID"
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
timeout 300 node ci/cdp-test.mjs; RC=$?; echo "cdp exit $RC"
adb exec-out screencap -p > ci-out/2-after-test.png
adb shell input keyevent KEYCODE_HOME; sleep 2; adb exec-out screencap -p > ci-out/3-home-icon.png
adb shell am start -n org.steady.app/.MainActivity; sleep 3; adb exec-out screencap -p > ci-out/4-relaunch.png
timeout 30 adb shell dumpsys audio | grep -iE "AudioPlaybackConfiguration|state:started|usage=USAGE_MEDIA" | head -20 > ci-out/audio-players.txt
timeout 30 adb shell dumpsys gfxinfo org.steady.app | head -40 > ci-out/gfxinfo.txt
timeout 30 adb logcat -d > ci-out/logcat-full.txt; grep -E 'SteadyJS' ci-out/logcat-full.txt; timeout 30 adb logcat -d | grep -E "SteadyJS|chromium|AndroidRuntime|FATAL" > ci-out/logcat.txt
cat ci-out/audio-players.txt ci-out/gfxinfo.txt | head -40
grep -E "FATAL|AndroidRuntime" ci-out/logcat.txt && RC=1
exit $RC
