#!/usr/bin/env bash
# Fail on high or critical advisories in production dependencies.
# Fails closed: if yarn audit does not produce a summary (registry error,
# network failure, tool crash), the step fails instead of passing silently.
set -euo pipefail

out="$(mktemp)"
trap 'rm -f "$out"' EXIT

# yarn audit exits with a severity bitmask, so its exit code alone can't tell
# "found advisories" from "the audit failed". Parse the JSON summary instead.
yarn -s audit --groups dependencies --json >"$out" || true

summary="$(grep '"type":"auditSummary"' "$out" || true)"
if [ -z "$summary" ]; then
  echo "audit-prod: yarn audit produced no summary; treating as failure." >&2
  grep '"type":"error"' "$out" >&2 || true
  exit 2
fi

node -e '
const s = JSON.parse(process.argv[1]).data;
const v = s.vulnerabilities;
const bad = (v.high || 0) + (v.critical || 0);
console.log(
  `audit-prod: ${s.dependencies} production deps; ` +
    `critical=${v.critical} high=${v.high} moderate=${v.moderate} low=${v.low}`,
);
if (bad > 0) {
  console.error("audit-prod: high/critical advisories in production deps. Run: yarn audit --groups dependencies");
  process.exit(1);
}
' "$summary"
