#!/usr/bin/env bash
# Prepara e avvia un telefono Android 15 emulato con lo schermo piccolo sui runner Linux di GitHub.
set -euo pipefail
sudo chmod 666 /dev/kvm
# avdmanager ed emulator non concordano sulla cartella predefinita: la si fissa.
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"
trap 'tail -40 /tmp/emulatore.log' ERR
SDK="$ANDROID_HOME/cmdline-tools/latest/bin"
IMAGE='system-images;android-35;google_apis;x86_64'
yes | "$SDK/sdkmanager" --install "$IMAGE" emulator platform-tools >/dev/null || true
echo no | "$SDK/avdmanager" create avd -n prova -k "$IMAGE" --force
nohup "$ANDROID_HOME/emulator/emulator" -avd prova -no-window -no-audio -no-boot-anim \
  -no-snapshot -gpu swiftshader_indirect -memory 4096 >/tmp/emulatore.log 2>&1 &
ADB="$ANDROID_HOME/platform-tools/adb"
timeout 120 "$ADB" wait-for-device
timeout 300 bash -c "until [ \"\$($ADB shell getprop sys.boot_completed | tr -d '\r')\" = 1 ]; do sleep 2; done"
"$ADB" shell wm size 1080x1920
"$ADB" shell wm density 480
for a in window_animation_scale transition_animation_scale animator_duration_scale; do
  "$ADB" shell settings put global "$a" 0
done
"$ADB" shell settings put secure show_ime_with_hard_keyboard 1
