#!/usr/bin/env bash
set -x
mkdir -p ci-out
adb wait-for-device; adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n org.steady.app/.MainActivity
sleep 10
adb exec-out screencap -p > ci-out/1-launch.png
PID=$(adb shell pidof org.steady.app | tr -d '\r')
echo "pid=$PID"
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
node ci/cdp-test.mjs; RC=$?
adb exec-out screencap -p > ci-out/2-after-test.png
adb shell dumpsys audio | grep -iE "AudioPlaybackConfiguration|state:started|usage=USAGE_MEDIA" | head -20 > ci-out/audio-players.txt
adb shell dumpsys gfxinfo org.steady.app | head -40 > ci-out/gfxinfo.txt
adb logcat -d | grep -E "SteadyJS|chromium|AndroidRuntime|FATAL" > ci-out/logcat.txt
cat ci-out/audio-players.txt ci-out/gfxinfo.txt | head -40
grep -E "FATAL|AndroidRuntime" ci-out/logcat.txt && RC=1
exit $RC
