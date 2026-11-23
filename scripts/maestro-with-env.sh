#!/usr/bin/env bash
# Wrap Maestro so flows receive APP_ID and TEST_EMAIL (-e / shell env).
# config.yaml `env:` is not applied to flow headers; flows use appId: ${APP_ID}.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export PATH="$HOME/.maestro/bin:${ANDROID_HOME:+$ANDROID_HOME/platform-tools:}${PATH}"

APP_ID="${APP_ID:-${MAESTRO_APP_ID:-com.notnamefit.app}}"
TEST_EMAIL="${TEST_EMAIL:-${MAESTRO_TEST_EMAIL:-e2e.test@notnamefit.app}}"
export APP_ID TEST_EMAIL

exec maestro test \
  --config "$ROOT/.maestro/config.yaml" \
  -e "APP_ID=${APP_ID}" \
  -e "TEST_EMAIL=${TEST_EMAIL}" \
  "$@"