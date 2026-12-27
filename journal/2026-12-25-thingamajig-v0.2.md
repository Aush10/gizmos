# 2026-12-25 · Thingamajig 0.2

Aush: Thingamajig shouldn't need Gizmo to work, but should still benefit from it.

- **Its own maths:** the formula engine is now built into the extension, so formulas and functions work with no Gizmo.
  The four columns act as a small sheet (A to D), so rows can use each other, like `=C2*2`.
- **Gizmo is an extra:** the window doesn't mention it until it's linked or a formula asks for it.
- **Changed:** `=A1` used to mean Gizmo's A1. Plain references now mean this window; Gizmo's is `=Gizmo!A1`.
- **Gizmo's side:** it also shares the number behind each cell, so `$1,200.50` can be used in maths.
- **Safety:** text that comes from a web page is never run as a formula.
- **Renamed (Dec 26):** Aush named it Thingamabob, because it bobs on the surface, scans for things and hooks one thing
  to another. Version 0.2.1 has the new name and a bobber icon. Older journal entries keep the old name.
