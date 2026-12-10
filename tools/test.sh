#!/usr/bin/env bash
# Runs tests, counts runs, and says when a journal entry is due (every 5 runs).
# Usage: tools/test.sh <dir> [test files...]   e.g.  tools/test.sh engine   or   tools/test.sh engine test/workbook.test.ts
# With no files it runs the folder's "npm test". Warns if no tests ran (usually a wrong path).
root="$(cd "$(dirname "$0")/.." && pwd)"
dir="$1"; shift
count_file="$root/journal/.test-runs"
n=$(( $(cat "$count_file" 2>/dev/null || echo 0) + 1 )); echo "$n" > "$count_file"
cd "$root/$dir" || exit 1
if [ $# -eq 0 ]; then out=$(npm test 2>&1); code=$?
else out=$(node --test "$@" 2>&1); code=$?; fi
echo "$out" | grep -E "^# (tests|pass|fail)|^not ok|error:|expected:|actual:" | head -40
echo "$out" | grep -qE "^# tests [1-9]" || { echo "!!! WARNING: no tests ran. Check the path."; code=1; }
echo "[test run #$n]"; [ $((n % 5)) -eq 0 ] && echo ">>> JOURNAL DUE (5 more test runs)"
exit $code
