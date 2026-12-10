#!/usr/bin/env bash
# The full check at each stable model: engine tests, app tests, app smoke test in Chrome, and type checks.
# Counts as one test run.
root="$(cd "$(dirname "$0")/.." && pwd)"
count_file="$root/journal/.test-runs"
n=$(( $(cat "$count_file" 2>/dev/null || echo 0) + 1 )); echo "$n" > "$count_file"
fail=0
step() { echo "== $1"; shift; out=$("$@" 2>&1); c=$?; echo "$out" | grep -E "^# (tests|pass|fail)|^not ok|error TS|ERROR|Built" | head -20; [ $c -ne 0 ] && { echo "   FAILED"; fail=1; }; }
step "engine tests"   bash -c "cd '$root/engine' && npm test"
step "engine types"   bash -c "cd '$root/engine' && npx tsc --noEmit"
step "app tests"      bash -c "cd '$root/app' && npm test"
step "app types"      bash -c "cd '$root/app' && npx tsc --noEmit"
step "app smoke"      bash -c "cd '$root/app' && npm run smoke"
echo "[test run #$n] $([ $fail -eq 0 ] && echo ALL GREEN || echo SOMETHING FAILED)"
[ $((n % 5)) -eq 0 ] && echo ">>> JOURNAL DUE (5 more test runs)"
exit $fail
