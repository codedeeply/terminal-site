#!/bin/sh
# Fail closed: refuse to start without a strong origin token. An empty token
# would let requests without the X-Origin-Auth header through.
set -eu
token="${ORIGIN_AUTH_TOKEN:-}"
if [ "${#token}" -lt 32 ] || [ "${#token}" -gt 128 ]; then
  echo "$0: ORIGIN_AUTH_TOKEN must be 32-128 characters; refusing to start" >&2
  exit 1
fi
case "$token" in
  *[!A-Za-z0-9_-]*)
    echo "$0: ORIGIN_AUTH_TOKEN may only contain A-Z a-z 0-9 _ -; refusing to start" >&2
    exit 1
    ;;
esac
