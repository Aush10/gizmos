# Hobnob

Snaps [Gizmo](../README.md) and Thingamabob (once called [Thingamajig](../thingamajig/)) beside your other windows
and keeps them together. It's a small program for Windows that sits by the clock. The tools work fine without it.

## Get it

1. Open the latest green **Hobnob** run under **Actions** and download **hobnob-windows** from its Artifacts.
2. Unzip it anywhere and double-click **hobnob.exe**. Nothing gets installed.
3. Windows may warn that the program isn't signed: choose *More info → Run anyway*.

A message and an icon by the clock tell you it's running. The icon may be behind the **^** arrow.

## Using it

| To… | Do this |
|---|---|
| Snap a tool | Drag Gizmo or Thingamabob close to another window's edge. A blue box shows where it will land. Let go |
| Move them together | Drag the window it's snapped to. The tool follows, and it follows edges you resize too |
| Hide them together | Minimize the window it's snapped to. Bringing it back brings the tool back |
| Unsnap | Drag the tool away |
| Snap a tool to a tool | Drag it to the other tool's free edge |
| Pause, unsnap everything or quit | Click the icon by the clock |

## Good to know

- Only the tools snap. Your other windows are left alone, but tools can snap to them.
- Tools don't snap to a maximized or full-screen window, because there's no room beside it. If a window is maximized
  while a tool is snapped to it, the tool waits and joins it again afterwards.
- It can't follow programs that run as administrator, because Windows doesn't allow it.
- Snaps aren't remembered after the Hobnob closes.
- It only handles windows for now. Passing information between the tools comes next.
- Nothing leaves your computer. The Hobnob doesn't use the internet or read what's in your windows, only their titles
  and where they are.

## For developers

`cargo test` runs the logic tests on any computer. On Windows, `cargo build --example plain_window` and then
`cargo test --test real_windows -- --ignored --test-threads 1` drags real windows with the mouse, so hands off while
it runs. The Chrome test needs `CHROME` set to the path of `chrome.exe`.

| Folder | What's in it |
|---|---|
| `src/geometry/` | Rectangles and sides |
| `src/snapping/` | When a tool snaps, where it lands, and what is snapped to what |
| `src/hobnob/` | What to do when a window is dragged, moved, minimized or closed |
| `src/win32/` | Everything that talks to Windows, including the icon by the clock |
| `src/tool_names.rs` | Which windows count as tools. Add new ones here |

## Credits

Designed by Aush. Built with [Claude](https://claude.ai) by Anthropic. MIT license.
