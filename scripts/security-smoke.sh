#!/usr/bin/env bash
# Step 88 — OWASP baseline smoke (auth rate limits + public endpoints)
set -euo pipefail

BASE="${API_URL:-http://localhost:8000}"

echo "== Health =="
curl -sf "$BASE/health" | head -c 200
echo

echo "== Ruleset (public) =="
curl -sf "$BASE/api/v1/config/ruleset" | head -c 120
echo

echo "== Auth rate limit (expect 429 after burst) =="
for i in $(seq 1 12); do
  code=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/v1/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"identifier":"ratelimit-test@example.com"}')
  echo "  attempt $i -> $code"
  if [ "$code" = "429" ]; then
    echo "Rate limit OK"
    exit 0
  fi
done

echo "WARN: rate limit not triggered in 12 attempts (backend may be unreachable)"
exit 1
