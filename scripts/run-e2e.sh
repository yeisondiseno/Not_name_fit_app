#!/usr/bin/env bash
# Run Maestro E2E flows against a running Expo app on Android emulator/device.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FLOWS_DIR="$ROOT/.maestro/flows"
FLOW="${1:-02-log-index-happy-path.yaml}"

if ! command -v maestro >/dev/null 2>&1; then
  echo "Maestro CLI not found. Install: https://maestro.mobile.dev/getting-started/installing-maestro"
  echo "  curl -Ls https://get.maestro.mobile.dev | bash"
  exit 1
fi

if ! adb devices | grep -q "device$"; then
  echo "No Android device/emulator detected. Start an emulator and run: cd front && pnpm start"
  exit 1
fi

export APP_ID="${APP_ID:-${MAESTRO_APP_ID:-com.notnamefit.app}}"
export TEST_EMAIL="${TEST_EMAIL:-${MAESTRO_TEST_EMAIL:-e2e.test@notnamefit.app}}"
export MAESTRO_APP_ID="$APP_ID"
export MAESTRO_TEST_EMAIL="$TEST_EMAIL"

echo "Running Maestro flow: $FLOW (appId=$APP_ID)"
bash "$ROOT/scripts/maestro-with-env.sh" "$FLOWS_DIR/$FLOW"
