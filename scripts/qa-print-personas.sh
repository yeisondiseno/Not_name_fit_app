#!/usr/bin/env bash
# Helper for planing/qa-mvp-checklist.md §3–§4 — prints persona + flag checklist (no Pass values).
set -euo pipefail

FLAGS_VERSION="${FLAGS_VERSION:-2026-11-16.1}"

cat <<EOF
MVP device QA matrix (fill Pass/Fail in planing/qa-mvp-checklist.md)

FLAGS_VERSION: ${FLAGS_VERSION}
Branch: feat/re-desing

Personas:
  P-cleared-metric  — region CO, es, PAR-Q cleared, gym, 3 d/w
  P-cleared-imperial — region US, en, home dumbbells, 3 d/w
  P-limited         — PAR-Q Q5 Yes → ActiveLimited
  P-v2-migrated     — legacy v2 account + birth_year backfill

Commands:
  make install && make up && make migrate
  make dev
  cd front && pnpm eas:maestro  # or scripts/run-e2e.sh per flow

Record device model, OS, app build, and FLAGS_VERSION for each row.
EOF