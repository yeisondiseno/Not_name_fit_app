#!/usr/bin/env bash
# One-shot local Maestro E2E: Postgres (if needed) → API → Metro → flow.
#
# Usage: bash scripts/e2e-local.sh [flow.yaml] [--no-up] [--keep-running] [--start-emulator]
#   flow          default: .maestro/flows/05-onboarding-v3-minimal.yaml (or a filename under .maestro/flows/)
#   --no-up       skip `make up` when Postgres is down (fail instead)
#   --keep-running  leave API/Metro (and emulator if started) running after the flow
#   --start-emulator  boot the first AVD if no device is connected (slow)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FLOWS_DIR="$ROOT/.maestro/flows"
DEFAULT_FLOW="$FLOWS_DIR/05-onboarding-v3-minimal.yaml"
API_LOG="/tmp/notnamefit-e2e-api.log"
METRO_LOG="/tmp/notnamefit-e2e-metro.log"
API_PORT=8000
METRO_PORT=8081
API_WAIT_MAX=60
METRO_WAIT_MAX=120

export PATH="$HOME/.maestro/bin:${ANDROID_HOME:+$ANDROID_HOME/platform-tools:}${PATH}"

NO_UP=0
KEEP_RUNNING=0
START_EMULATOR=0
FLOW=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --no-up) NO_UP=1 ;;
    --keep-running) KEEP_RUNNING=1 ;;
    --start-emulator) START_EMULATOR=1 ;;
    -h|--help)
      sed -n '2,12p' "$0"
      exit 0
      ;;
    -*)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
    *)
      if [[ -z "$FLOW" ]]; then
        FLOW="$1"
      else
        echo "Unexpected extra argument: $1" >&2
        exit 1
      fi
      ;;
  esac
  shift
done

[[ -z "$FLOW" ]] && FLOW="$DEFAULT_FLOW"
if [[ "$FLOW" != /* ]]; then
  if [[ -f "$ROOT/$FLOW" ]]; then
    FLOW="$ROOT/$FLOW"
  elif [[ -f "$FLOWS_DIR/$FLOW" ]]; then
    FLOW="$FLOWS_DIR/$FLOW"
  elif [[ -f "$FLOW" ]]; then
    FLOW="$(cd "$(dirname "$FLOW")" && pwd)/$(basename "$FLOW")"
  fi
fi
[[ -f "$FLOW" ]] || { echo "Flow file not found: $FLOW" >&2; exit 1; }

ANDROID_SDK="${ANDROID_HOME:-$HOME/Android/Sdk}"
ADB="$ANDROID_SDK/platform-tools/adb"
EMULATOR="$ANDROID_SDK/emulator/emulator"

BACK_PID=""
METRO_PID=""
EMU_PID=""
STARTED_BACK=0
STARTED_METRO=0
STARTED_EMU=0

fail() { echo "Error: $*" >&2; exit 1; }

cleanup() {
  local code=$?
  if [[ "$KEEP_RUNNING" -eq 0 ]]; then
    [[ "$STARTED_BACK" -eq 1 && -n "$BACK_PID" ]] && kill "$BACK_PID" 2>/dev/null || true
    [[ "$STARTED_METRO" -eq 1 && -n "$METRO_PID" ]] && kill "$METRO_PID" 2>/dev/null || true
    if [[ "$STARTED_EMU" -eq 1 ]]; then
      [[ -n "$EMU_PID" ]] && kill "$EMU_PID" 2>/dev/null || true
      [[ -x "$ADB" ]] && "$ADB" emu kill >/dev/null 2>&1 || true
    fi
  fi
  exit "$code"
}
trap cleanup EXIT INT TERM

postgres_ready() {
  if command -v pg_isready >/dev/null 2>&1; then
    pg_isready -h localhost -p 5432 -U fit -d fit >/dev/null 2>&1 && return 0
  fi
  if command -v podman >/dev/null 2>&1; then
    podman exec not_name_fit_db pg_isready -U fit -d fit >/dev/null 2>&1 && return 0
  fi
  if command -v docker >/dev/null 2>&1; then
    docker exec not_name_fit_db pg_isready -U fit -d fit >/dev/null 2>&1 && return 0
  fi
  return 1
}

api_healthy() {
  curl -sf "http://localhost:${API_PORT}/health" >/dev/null 2>&1
}

metro_up() {
  if command -v ss >/dev/null 2>&1 && ss -tln 2>/dev/null | grep -q ":${METRO_PORT} "; then
    return 0
  fi
  if curl -sf "http://127.0.0.1:${METRO_PORT}/status" >/dev/null 2>&1; then
    return 0
  fi
  return 1
}

command -v maestro >/dev/null 2>&1 || fail "Maestro CLI not found. Install: curl -Ls https://get.maestro.mobile.dev | bash"
[[ -x "$ADB" ]] || fail "adb not found (set ANDROID_HOME or install Android SDK platform-tools)"

echo "==> Postgres"
if postgres_ready; then
  echo "Postgres already accepting connections"
elif [[ "$NO_UP" -eq 1 ]]; then
  fail "Postgres not ready and --no-up set (run: make up)"
else
  make -s -C "$ROOT" up
fi

echo "==> API :${API_PORT}"
if api_healthy; then
  echo "API already healthy"
else
  : >"$API_LOG"
  (make -s -C "$ROOT" dev-back) >>"$API_LOG" 2>&1 &
  BACK_PID=$!
  STARTED_BACK=1
  for _ in $(seq 1 "$API_WAIT_MAX"); do
    api_healthy && break
    kill -0 "$BACK_PID" 2>/dev/null || fail "API process exited; see $API_LOG"
    sleep 1
  done
  api_healthy || fail "API did not answer /health within ${API_WAIT_MAX}s; see $API_LOG"
  echo "API ready (log: $API_LOG)"
fi

echo "==> Metro (dev client)"
if metro_up; then
  echo "Metro already listening on :${METRO_PORT}"
else
  : >"$METRO_LOG"
  (cd "$ROOT/front" && exec env REACT_NATIVE_PACKAGER_HOSTNAME=10.0.2.2 pnpm start:dev) >>"$METRO_LOG" 2>&1 &
  METRO_PID=$!
  STARTED_METRO=1
  for _ in $(seq 1 "$METRO_WAIT_MAX"); do
    metro_up && break
    kill -0 "$METRO_PID" 2>/dev/null || fail "Metro process exited; see $METRO_LOG"
    sleep 1
  done
  metro_up || fail "Metro did not start within ${METRO_WAIT_MAX}s; see $METRO_LOG"
  echo "Metro ready (log: $METRO_LOG)"
fi

echo "==> Android device"
if ! "$ADB" devices | grep -qE '[[:space:]]device$'; then
  if [[ "$START_EMULATOR" -eq 1 ]]; then
    [[ -x "$EMULATOR" ]] || fail "emulator binary not found under $ANDROID_SDK"
    AVD="$("$EMULATOR" -list-avds 2>/dev/null | head -1)"
    [[ -n "$AVD" ]] || fail "No AVD found; create one in Android Studio"
    echo "Booting emulator: $AVD"
    "$EMULATOR" -avd "$AVD" -memory 2048 -no-snapshot-save -no-boot-anim >/tmp/notnamefit-e2e-emulator.log 2>&1 &
    EMU_PID=$!
    STARTED_EMU=1
    "$ADB" wait-for-device
    until [[ "$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == "1" ]]; do
      kill -0 "$EMU_PID" 2>/dev/null || fail "Emulator exited; see /tmp/notnamefit-e2e-emulator.log"
      sleep 2
    done
  else
    echo "No Android device/emulator detected." >&2
    echo "Start an emulator manually, for example:" >&2
    echo "  emulator -avd \"\$(emulator -list-avds | head -1)\" -no-audio -no-boot-anim" >&2
    echo "Or re-run with: --start-emulator" >&2
    exit 1
  fi
fi
"$ADB" devices | grep 'device$' || true
"$ADB" reverse "tcp:${API_PORT}" "tcp:${API_PORT}" >/dev/null 2>&1 || true
"$ADB" reverse "tcp:${METRO_PORT}" "tcp:${METRO_PORT}" >/dev/null 2>&1 || true

export APP_ID="${APP_ID:-${MAESTRO_APP_ID:-com.notnamefit.app}}"
export TEST_EMAIL="${TEST_EMAIL:-${MAESTRO_TEST_EMAIL:-e2e.test@notnamefit.app}}"
echo "==> Maestro: $FLOW (appId=$APP_ID)"
set +e
bash "$ROOT/scripts/maestro-with-env.sh" "$FLOW"
MAESTRO_EXIT=$?
set -e
exit "$MAESTRO_EXIT"