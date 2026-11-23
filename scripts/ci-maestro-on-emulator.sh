#!/usr/bin/env bash
# Runs inside reactivecircus/android-emulator-runner (one shell — do not split into separate CI lines).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FLOW="${1:-.maestro/flows/02-log-index-happy-path.yaml}"
if [[ "$FLOW" != /* ]]; then
  FLOW="$ROOT/$FLOW"
fi

export PATH="$HOME/.maestro/bin:${ANDROID_HOME:+$ANDROID_HOME/platform-tools:}${PATH}"
export APP_ID="${APP_ID:-com.notnamefit.app}"
export EXPO_NO_METRO_WORKSPACE_ROOT=1
export CI=1

ADB="${ANDROID_HOME:?}/platform-tools/adb"
command -v maestro >/dev/null 2>&1 || { echo "Maestro CLI missing under $HOME/.maestro/bin" >&2; exit 127; }

wait_for_app() {
  local pkg="$1" max="${2:-240}" i
  for ((i = 1; i <= max; i++)); do
    if "$ADB" shell pm list packages 2>/dev/null | grep -q "$pkg"; then
      return 0
    fi
    sleep 5
  done
  return 1
}

echo "==> Build and install dev client (expo run:android)"
RUN_LOG="/tmp/expo-run-android.log"
(
  cd "$ROOT/front"
  pnpm exec expo run:android --no-bundler
) >"$RUN_LOG" 2>&1 &
BUILD_PID=$!

(
  cd "$ROOT/front"
  pnpm exec expo start --dev-client --port 8081
) >"/tmp/expo-metro.log" 2>&1 &
METRO_PID=$!

if ! wait_for_app "com.notnamefit.app" 240; then
  echo "Dev client not installed after wait; tail expo log:" >&2
  tail -n 80 "$RUN_LOG" >&2 || true
  kill "$BUILD_PID" "$METRO_PID" 2>/dev/null || true
  exit 1
fi

echo "==> Launch app"
"$ADB" shell monkey -p com.notnamefit.app -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1 || true
sleep 20

echo "==> Maestro: $FLOW"
bash "$ROOT/scripts/maestro-with-env.sh" "$FLOW"
MAESTRO_EXIT=$?
kill "$BUILD_PID" "$METRO_PID" 2>/dev/null || true
exit "$MAESTRO_EXIT"