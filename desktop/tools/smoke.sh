#!/usr/bin/env bash
# Linux-only smoke test of the desktop app: builds it, starts it on a virtual screen, types a formula,
# and checks the workspace file was saved. Needs xvfb and xdotool. Leaves a screenshot in /tmp/gizmo-desktop.png.
set -u
here="$(cd "$(dirname "$0")/.." && pwd)"
npm --prefix "$here/../app" run build >/dev/null || exit 1
(cd "$here/src-tauri" && cargo build -q) || exit 1
home=$(mktemp -d)  # a throwaway home folder, so the test starts with no saved workspaces
inner=$(mktemp --suffix .sh)
cat > "$inner" <<SCRIPT
HOME="$home" "$here/src-tauri/target/debug/gizmo" >/tmp/gizmo-desktop.log 2>&1 &
pid=\$!
sleep 6
wid=\$(xdotool search --name "^Gizmo\$" | head -1)
xdotool windowactivate --sync "\$wid" 2>/dev/null; sleep 1
xdotool type --delay 60 "12"; xdotool key Return; sleep 0.3
xdotool type --delay 60 "=A1*3"; xdotool key Return; sleep 1.5
import -window root /tmp/gizmo-desktop.png
kill \$pid
SCRIPT
timeout 90 xvfb-run -a -s "-screen 0 800x500x24" bash "$inner" 2>/dev/null
rm -f "$inner"
file=$(find "$home" -name "*.gizmo.json" 2>/dev/null | head -1)
if [ -n "$file" ] && grep -q '"A2": "=A1\*3"' "$file"; then echo "desktop smoke: PASS (${file#$home/})"; rm -rf "$home"; exit 0; fi
echo "desktop smoke: FAIL (no saved workspace with A2 = =A1*3)"; exit 1
