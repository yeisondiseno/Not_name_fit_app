#!/usr/bin/env bash
# CI Maestro on an already-booted Android emulator (android-emulator-runner script block).
# Expects: repo checkout, front deps, API listening on host :8000 (Postgres migrated).
#
# Usage (from workflow): bash scripts/ci-maestro-on-emulator.sh
#   MAESTRO_CI_FLOW   default: .maestro/flows/02-log-index-happy-path.yaml
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FLOW="${MAESTRO_CI_FLOW:-.maestro/flows/02-log-index-happy-path.yaml}"
API_PORT="${API_PORT:-8000}"
METRO_PORT="${METRO_PORT:-8081}"
METRO_LOG="${METRO_LOG:-/tmp/notnamefit-ci-metro.log}"
METRO_WAIT_MAX="${METRO_WAIT_MAX:-180}"

ANDROID_SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
ADB="$ANDROID_SDK/platform-tools/adb"

export PATH="$HOME/.maestro/bin:${ANDROID_SDK}/platform-tools:${PATH}"
export APP_ID="${APP_ID:-com.notnamefit.app}"
export TEST_EMAIL="${TEST_EMAIL:-e2e.test@notnamefit.app}"
export EXPO_NO_REACT_NATIVE_DEVTOOLS=1

if ! command -v maestro >/dev/null 2>&1; then
  echo "==> Installing Maestro CLI (CI emulator script)"
  curl -Ls "https://get.maestro.mobile.dev" | bash
  export PATH="$HOME/.maestro/bin:$PATH"
fi

command -v maestro >/dev/null 2>&1 || {
  echo "Maestro CLI not on PATH after install" >&2
  exit 1
}

[[ -x "$ADB" ]] || {
  echo "adb not found at $ADB (set ANDROID_HOME)" >&2
  exit 1
}

echo "==> Wait for emulator"
"$ADB" wait-for-device
until [[ "$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == "1" ]]; do
  sleep 2
done
"$ADB" devices

echo "==> Build and install dev client ($APP_ID)"
(cd "$ROOT/front" && pnpm exec expo run:android --no-bundler)

echo "==> Metro (pnpm start:dev)"
: >"$METRO_LOG"
(cd "$ROOT/front" && exec pnpm start:dev) >>"$METRO_LOG" 2>&1 &
METRO_PID=$!
metro_up() {
  curl -sf "http://127.0.0.1:${METRO_PORT}/status" >/dev/null 2>&1
}
for _ in $(seq 1 "$METRO_WAIT_MAX"); do
  metro_up && break
  kill -0 "$METRO_PID" 2>/dev/null || {
    echo "Metro exited early; log:" >&2
    tail -80 "$METRO_LOG" >&2 || true
    exit 1
  }
  sleep 1
done
metro_up || {
  echo "Metro did not start within ${METRO_WAIT_MAX}s" >&2
  tail -100 "$METRO_LOG" >&2 || true
  exit 1
}

echo "==> adb reverse (Metro + API)"
"$ADB" reverse "tcp:${METRO_PORT}" "tcp:${METRO_PORT}" >/dev/null 2>&1 || true
"$ADB" reverse "tcp:${API_PORT}" "tcp:${API_PORT}" >/dev/null 2>&1 || true

if [[ "$FLOW" != /* ]]; then
  if [[ -f "$ROOT/$FLOW" ]]; then
    FLOW="$ROOT/$FLOW"
  elif [[ -f "$ROOT/.maestro/flows/$(basename "$FLOW")" ]]; then
    FLOW="$ROOT/.maestro/flows/$(basename "$FLOW")"
  fi
fi
[[ -f "$FLOW" ]] || {
  echo "Flow not found: $FLOW" >&2
  exit 1
}

echo "==> Maestro: $FLOW (appId=$APP_ID)"
bash "$ROOT/scripts/maestro-with-env.sh" "$FLOW"