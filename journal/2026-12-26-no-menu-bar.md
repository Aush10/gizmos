# 2026-12-26 · No menu bar

Aush's original goal was an app with no menu bar, so the row of buttons at the top is gone.

- **Right-click menus:** workspace, grid size, names, sharing and keep on top are at the end of every cell's menu, and
  are the whole menu anywhere else. It fits the 460×320 desktop window without scrolling.
- **Cell tracker:** the row under the formula lists the cells it uses with their values, errors in red. Named ranges
  and named functions are followed to the real cells. It updates while you type.
- **Where am I:** the workspace name moved to the bottom line, since its button is gone.
- **Fixed on the way:** closing a menu with Escape left the keyboard dead until you clicked the grid.
- **Tested:** engine, app and browser tests, plus the desktop-only menu items in a browser with a stand-in for the
  desktop app. Not run in the real desktop app.
