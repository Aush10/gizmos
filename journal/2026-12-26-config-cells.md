# 2026-12-26 · Configuration cells (^^)

Aush asked for grid, bar and colour tools without a toolbar: a cell starting with `^^` sets a state for the gizmo.
Built `color`, `bargrid` and `size`, with `BG`, `TM`, `under()` and twelve colours.

- **Readings chosen where the ask was open:** `bargrid(5,5,black,5)` is a bar every 5 rows, every 5 columns, black,
  5 thick. `TM` is the window's own colour. `under()` runs down to the next `^^` cell.
- **Colours and bars are live:** worked out from the cells each redraw, so clearing the cell removes them.
  `size` acts once, when the cell is entered, so spills and resizing by hand still work.
- **Also fixed:** a selection was invisible on coloured cells.
- **Tested:** engine and app tests, plus Chrome. Not tried in the Windows app.
