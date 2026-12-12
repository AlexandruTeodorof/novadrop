#!/usr/bin/env bash
# Smoke test: hit key routes on production, verify they return 200 and expected content.
# Usage: npm run smoke              (uses SMOKE_URL or defaults to localhost:3000)
#        SMOKE_URL=https://novadrop-alpha.vercel.app npm run smoke

set -euo pipefail

BASE="${SMOKE_URL:-http://localhost:3000}"
PASS=0
FAIL=0

check() {
  local path="$1"
  local expect="$2"
  local url="${BASE}${path}"

  local status
  local body
  body=$(curl -sS -o /dev/null -w "%{http_code}" -L --max-time 15 "$url" 2>/dev/null) || body="000"

  if [ "$body" = "$expect" ]; then
    echo "  PASS  $path  ($body)"
    PASS=$((PASS + 1))
  else
    echo "  FAIL  $path  (got $body, expected $expect)"
    FAIL=$((FAIL + 1))
  fi
}

check_body() {
  local path="$1"
  local needle="$2"
  local url="${BASE}${path}"

  local body
  body=$(curl -sS -L --max-time 15 "$url" 2>/dev/null) || body=""

  if echo "$body" | grep -qi "$needle"; then
    echo "  PASS  $path  (contains '$needle')"
    PASS=$((PASS + 1))
  else
    echo "  FAIL  $path  (missing '$needle')"
    FAIL=$((FAIL + 1))
  fi
}

echo ""
echo "Novadrop smoke test"
echo "Target: $BASE"
echo "---"

echo ""
echo "Route health (HTTP 200):"
check "/"               "200"
check "/feed"           "200"
check "/venue"          "200"
check "/auth/login"     "200"
check "/auth/sign-up"   "200"
check "/onboarding"     "200"
check "/design-system"  "200"
check "/p"              "200"

echo ""
echo "Content checks:"
check_body "/"           "Novadrop"
check_body "/venue"      "Novadrop"
check_body "/auth/login" "Novadrop"

echo ""
echo "---"
echo "Results: $PASS passed, $FAIL failed"

if [ "$FAIL" -gt 0 ]; then
  exit 1
fi
