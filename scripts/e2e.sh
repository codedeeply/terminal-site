#!/usr/bin/env bash
# Build the production image, run it with a throwaway token, then run the
# curl smoke test and Playwright against it. Used by CI and `yarn test:e2e`.
set -euo pipefail

cd "$(dirname "$0")/.."
image="${E2E_IMAGE:-terminal-site:e2e}"
name="terminal-site-e2e"
port="${E2E_PORT:-3000}"
export ORIGIN_AUTH_TOKEN="${ORIGIN_AUTH_TOKEN:-e2e_$(openssl rand -hex 24)}"
export E2E_BASE_URL="http://127.0.0.1:$port"

if [ -z "${E2E_SKIP_BUILD:-}" ]; then
  docker build -t "$image" .
fi

# Fail closed: the container must refuse to start without a valid token.
# Run detached and poll, so a regression that lets nginx start can't hang CI.
bad=$(docker run -d -e ORIGIN_AUTH_TOKEN=short "$image")
for _ in $(seq 1 15); do
  [ "$(docker inspect -f '{{.State.Running}}' "$bad")" = "false" ] && break
  sleep 1
done
running=$(docker inspect -f '{{.State.Running}}' "$bad")
code=$(docker inspect -f '{{.State.ExitCode}}' "$bad")
docker rm -f "$bad" >/dev/null 2>&1 || true
if [ "$running" != "false" ] || [ "$code" = "0" ]; then
  echo "FAIL container accepted an invalid token (running=$running exit=$code)"
  exit 1
fi
echo "ok   container refuses an invalid token (exit $code)"

docker rm -f "$name" >/dev/null 2>&1 || true
docker run -d --name "$name" -p "127.0.0.1:$port:3000" \
  -e ORIGIN_AUTH_TOKEN "$image" >/dev/null
trap 'docker logs "$name" >e2e-container.log 2>&1 || true; docker rm -f "$name" >/dev/null 2>&1 || true' EXIT

for _ in $(seq 1 30); do
  curl -sf "$E2E_BASE_URL/healthz" >/dev/null && break
  sleep 1
done

scripts/smoke.sh "$E2E_BASE_URL"
yarn -s playwright test "$@"
