#!/usr/bin/env bash
# Spin up the full local stack: Postgres → migrations → FastAPI → Android emulator → Expo dev client.
#
# Usage: bash scripts/dev-local.sh [--rebuild] [--skip-install] [--no-emulator] [--avd NAME]
#   --rebuild       force a native Android build (expo run:android) even if the app is installed
#   --skip-install  skip `uv sync` / `pnpm install`
#   --no-emulator   do not boot an emulator (use a USB device already connected)
#   --avd NAME      emulator to boot (default: $AVD or the first one listed)
#
# Ctrl+C stops Metro, the backend and the emulator started by this script. Postgres keeps running (`make down`).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="$ROOT/.dev-logs"
ANDROID_SDK="${ANDROID_HOME:-$HOME/Android/Sdk}"
ADB="$ANDROID_SDK/platform-tools/adb"
EMULATOR="$ANDROID_SDK/emulator/emulator"
APP_ID="com.notnamefit.app"
API_PORT=8000

REBUILD=0
SKIP_INSTALL=0
USE_EMULATOR=1
AVD="${AVD:-}"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --rebuild) REBUILD=1 ;;
    --skip-install) SKIP_INSTALL=1 ;;
    --no-emulator) USE_EMULATOR=0 ;;
    --avd) AVD="$2"; shift ;;
    -h|--help) sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
  shift
done

step() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
fail() { printf '\033[1;31mError:\033[0m %s\n' "$*" >&2; exit 1; }

BACK_PID=""
EMU_PID=""
DB_STARTED=0
cleanup() {
  step "Stopping local stack"
  [[ -n "$BACK_PID" ]] && kill "$BACK_PID" 2>/dev/null || true
  [[ -n "$EMU_PID" ]] && "$ADB" emu kill >/dev/null 2>&1 || true
  [[ "$DB_STARTED" -eq 1 ]] && echo "Postgres is still running (stop it with: make down)" || true
}
trap cleanup EXIT INT TERM

mkdir -p "$LOG_DIR"

# ---------------------------------------------------------------- preflight
step "Checking prerequisites"
command -v uv >/dev/null || fail "uv not found → curl -LsSf https://astral.sh/uv/install.sh | sh"
command -v pnpm >/dev/null || fail "pnpm not found → npm i -g pnpm"
[[ -x "$ADB" ]] || fail "adb not found in $ANDROID_SDK (set ANDROID_HOME)"

# Gradle needs a full JDK (javac); prefer 21, then 17, then 25 (Fedora ≥43).
if [[ -z "${JAVA_HOME:-}" || ! -x "${JAVA_HOME}/bin/javac" ]]; then
  JAVA_HOME=""
  for v in 21 17 25 27; do
    for d in /usr/lib/jvm/java-"$v"-openjdk* /usr/lib/jvm/jdk-"$v"*; do
      [[ -x "$d/bin/javac" ]] && JAVA_HOME="$d" && break 2
    done
  done
  if [[ -z "$JAVA_HOME" ]]; then
    for d in /usr/lib/jvm/java-latest-openjdk*; do
      [[ -x "$d/bin/javac" ]] && JAVA_HOME="$d" && break
    done
  fi
  [[ -n "$JAVA_HOME" ]] || fail "No JDK with javac found (tried 21/17/25) → Fedora ≥43: sudo dnf install -y java-25-openjdk-devel (or java-latest-openjdk-devel)"
fi
export JAVA_HOME ANDROID_HOME="$ANDROID_SDK"
echo "JAVA_HOME=$JAVA_HOME"

# ---------------------------------------------------------------- dependencies
if [[ "$SKIP_INSTALL" -eq 0 ]]; then
  step "Installing dependencies"
  (cd "$ROOT/back" && uv sync --group dev)
  (cd "$ROOT/front" && pnpm install)
fi

# ---------------------------------------------------------------- database
step "Starting Postgres"
make -s -C "$ROOT" up
DB_STARTED=1

step "Running migrations"
make -s -C "$ROOT" migrate

# ---------------------------------------------------------------- backend
step "Starting FastAPI on :$API_PORT (log: .dev-logs/back.log)"
if curl -sf "http://localhost:$API_PORT/health" >/dev/null; then
  echo "Backend already running, reusing it"
else
  (cd "$ROOT/back" && exec uv run uvicorn app.main:app --reload --host 0.0.0.0 --port "$API_PORT") \
    >"$LOG_DIR/back.log" 2>&1 &
  BACK_PID=$!
  for _ in $(seq 1 30); do
    curl -sf "http://localhost:$API_PORT/health" >/dev/null && break
    kill -0 "$BACK_PID" 2>/dev/null || fail "Backend crashed, see $LOG_DIR/back.log"
    sleep 1
  done
  curl -sf "http://localhost:$API_PORT/health" >/dev/null || fail "Backend did not answer /health, see $LOG_DIR/back.log"
fi

# ---------------------------------------------------------------- android device
step "Preparing Android device"
if ! "$ADB" devices | grep -q "device$"; then
  [[ "$USE_EMULATOR" -eq 1 ]] || fail "No device connected (plug a phone with USB debugging or drop --no-emulator)"
  [[ -n "$AVD" ]] || AVD="$("$EMULATOR" -list-avds | head -1)"
  [[ -n "$AVD" ]] || fail "No AVD found; create one in Android Studio / avdmanager"
  echo "Booting emulator $AVD (log: .dev-logs/emulator.log)"
  "$EMULATOR" -avd "$AVD" -memory 2048 -no-snapshot-save -no-boot-anim >"$LOG_DIR/emulator.log" 2>&1 &
  EMU_PID=$!
  "$ADB" wait-for-device
  until [[ "$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == "1" ]]; do
    kill -0 "$EMU_PID" 2>/dev/null || fail "Emulator exited, see $LOG_DIR/emulator.log"
    sleep 2
  done
fi
"$ADB" devices | grep "device$"

# Device's localhost:8000 → host backend (works for emulator and USB phone alike).
"$ADB" reverse tcp:"$API_PORT" tcp:"$API_PORT" >/dev/null
export EXPO_PUBLIC_API_URL="http://localhost:$API_PORT"

# ---------------------------------------------------------------- app
cd "$ROOT/front"
if [[ "$REBUILD" -eq 1 ]] || ! "$ADB" shell pm list packages | grep -q "$APP_ID"; then
  step "Building and installing the dev client (first time takes several minutes)"
  pnpm android
else
  step "Dev client already installed → starting Metro (use --rebuild after native changes)"
  pnpm exec expo start --dev-client --android
fi
