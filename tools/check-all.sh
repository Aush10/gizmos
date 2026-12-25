#!/usr/bin/env bash
# The full check at each stable model: engine tests, app tests, app smoke test in Chrome, and type checks.
# Counts as one test run.
root="$(cd "$(dirname "$0")/.." && pwd)"
count_file="$root/journal/.test-runs"
n=$(( $(cat "$count_file" 2>/dev/null || echo 0) + 1 )); echo "$n" > "$count_file"
fail=0
step() { echo "== $1"; shift; out=$("$@" 2>&1); c=$?; echo "$out" | grep -E "^# (tests|pass|fail)|^not ok|error TS|ERROR|Built|desktop smoke" | head -20; [ $c -ne 0 ] && { echo "   FAILED"; fail=1; }; }
step "engine tests"   bash -c "cd '$root/engine' && npm test"
step "engine types"   bash -c "cd '$root/engine' && npx tsc --noEmit"
step "app tests"      bash -c "cd '$root/app' && npm test"
step "app types"      bash -c "cd '$root/app' && npx tsc --noEmit"
step "app smoke"      bash -c "cd '$root/app' && npm run smoke"
step "thingamajig tests" bash -c "cd '$root/thingamajig' && npm test"
step "thingamajig types" bash -c "cd '$root/thingamajig' && npx tsc --noEmit"
step "thingamajig smoke" bash -c "cd '$root/thingamajig' && npm run smoke"
if command -v cargo >/dev/null && command -v xvfb-run >/dev/null; then
  step "desktop smoke" bash -c "'$root/desktop/tools/smoke.sh'"
else
  echo "== desktop smoke (skipped: needs cargo and xvfb)"
fi
echo "[test run #$n] $([ $fail -eq 0 ] && echo ALL GREEN || echo SOMETHING FAILED)"
[ $((n % 5)) -eq 0 ] && echo ">>> JOURNAL DUE (5 more test runs)"
exit $fail
