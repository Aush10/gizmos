# 2026-12-21 · Thingamajig 0.1

Aush chose a browser extension over Chrome's debugging port. Built version 1 from the corkboard outline: connect to
one tab, list its fields in four columns, bring in Gizmo cells, fill on Send.

- **Gizmo's side:** a 🔗 button shares what each cell shows at `127.0.0.1`, read-only and off by default.
- **Bug found by testing:** a page that wiped a value straight away was counted as filled. Each fill is now checked
  against what the field should show.
- **Second bug, found on GitHub:** scanning again while a slow Send was still finishing mixed up their messages. Scans
  and sends now take turns, and a covered-up page no longer slows Send down.
- **Tested:** logic tests, six browser checks, and one full run on Linux with the real Gizmo app and the real
  Alt+Shift+F shortcut. An ordinary website was refused when it tried to read the cells.
- **Not tested:** Windows.
- **Left for later:** windows that snap together, and the follow-ups in ISSUES.md (#31 to #33).
