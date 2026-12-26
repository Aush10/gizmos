// The menu items for Gizmo itself: workspace, grid size, names, and (desktop app) sharing and keep on top.
// They sit at the end of every cell's right-click menu, and are the whole menu anywhere else in the window.

import type { AppState } from "../state/appState.ts";
import type { Workspaces } from "../state/workspaces.ts";
import type { DesktopToggles } from "./desktopToggles.ts";
import { el } from "./elements.ts";
import { focusFirst, openPopoverAt } from "./popover.ts";
import { workspaceList } from "./workspaceMenu.ts";
import { sizeForm } from "./sizeMenu.ts";

export interface GizmoMenuParts {
  state: AppState;
  ws: Workspaces | null;
  names: { isOpen(): boolean; toggle(): void };
  /** Null in a browser. */
  desktop: DesktopToggles | null;
}

export function openGizmoMenu(parts: GizmoMenuParts, x: number, y: number): void {
  openPopoverAt(x, y, (panel, close) => addGizmoItems(panel, close, parts), "gizmo-menu");
}

export function addGizmoItems(panel: HTMLElement, close: () => void, { state, ws, names, desktop }: GizmoMenuParts): void {
  const item = (text: string, run: () => void, cls = "") => {
    const b = el("button", "menu-item " + cls, text);
    b.addEventListener("click", run);
    panel.appendChild(b);
  };
  const sub = (title: string, body: () => HTMLElement) => () => {
    panel.replaceChildren(el("div", "menu-title", title), body());
    focusFirst(panel);
  };
  const toggle = (text: string, on: boolean, run: () => void) => item(`${on ? "✓ " : ""}${text}`, () => { close(); run(); });

  if (ws) item(`Workspace: ${state.wb.name} ▸`, sub("Workspaces", () => workspaceList(state, ws, close)), "workspace-item");
  item(`Grid size: ${state.wb.rows}×${state.wb.cols} ▸`, sub("Grid size", () => sizeForm(state, close)), "size-item");
  toggle("Names panel", names.isOpen(), names.toggle);
  if (desktop?.sharing) toggle("Share with Thingamajig", desktop.sharing.isOn(), desktop.sharing.toggle);
  if (desktop) toggle("Keep on top", desktop.pin.isOn(), desktop.pin.toggle);
}
