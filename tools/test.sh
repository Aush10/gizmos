#!/usr/bin/env bash
# Runs a test command, counts runs, and says when a journal entry is due (every 5 runs).
# Usage: tools/test.sh <dir> [npm script or extra args]   e.g.  tools/test.sh engine   or   tools/test.sh engine test/workbook.test.ts
root="$(cd "$(dirname "$0")/.." && pwd)"
dir="$1"; shift
count_file="$root/journal/.test-runs"
n=$(( $(cat "$count_file" 2>/dev/null || echo 0) + 1 )); echo "$n" > "$count_file"
cd "$root/$dir"
if [ $# -eq 0 ]; then npm test 2>&1 | grep -E "^# (tests|pass|fail)|^not ok|failureType|error:|expected|actual" | head -40; code=${PIPESTATUS[0]}
else node --test "$@" 2>&1 | grep -E "^# (tests|pass|fail)|^not ok|error:|expected|actual" | head -40; code=${PIPESTATUS[0]}; fi
echo "[test run #$n]"; [ $((n % 5)) -eq 0 ] && echo ">>> JOURNAL DUE (5 more test runs)"
exit $code
