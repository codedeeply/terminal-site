#!/usr/bin/env bash
# Smoke-test the production image: origin lock, health check, static files.
# Usage: ORIGIN_AUTH_TOKEN=... scripts/smoke.sh [base_url]
# The token is a throwaway test value; never pass the real one here.
set -euo pipefail

base="${1:-http://127.0.0.1:3000}"
token="${ORIGIN_AUTH_TOKEN:?set ORIGIN_AUTH_TOKEN}"
fail=0

# check <name> <expected_status> <path> [curl args...]
check() {
  local name="$1" want="$2" path="$3"
  shift 3
  local got
  got=$(curl -s -o /dev/null -w '%{http_code}' "$@" "$base$path")
  if [ "$got" = "$want" ]; then
    echo "ok   $name ($got)"
  else
    echo "FAIL $name: want $want, got $got"
    fail=1
  fi
}

auth=(-H "X-Origin-Auth: $token")

check "healthz without token" 200 /healthz
check "index with token" 200 / "${auth[@]}"
check "PGP.txt with token" 200 /PGP.txt "${auth[@]}"
check "index without token" 403 /
check "index with wrong token" 403 / -H "X-Origin-Auth: wrong-token-0000000000000000000000000"
check "unknown path with token" 404 /nope "${auth[@]}"

if curl -s "${auth[@]}" "$base/PGP.txt" | head -1 | grep -qx -- '-----BEGIN PGP PUBLIC KEY BLOCK-----'; then
  echo "ok   PGP.txt body is an armored key"
else
  echo "FAIL PGP.txt body is not an armored key"
  fail=1
fi

asset=$(curl -s "${auth[@]}" "$base/" | grep -o '/_next/static/[^"]*\.js' | head -1 || true)
if [ -z "$asset" ]; then
  echo "FAIL no /_next/static asset referenced from /"
  fail=1
else
  check "static asset with token" 200 "$asset" "${auth[@]}"
  check "static asset without token" 403 "$asset"
  if curl -s -D - -o /dev/null "${auth[@]}" "$base$asset" | grep -qi '^cache-control:.*immutable'; then
    echo "ok   static asset is immutable"
  else
    echo "FAIL static asset missing immutable cache-control"
    fail=1
  fi
fi

exit "$fail"
