// The row of buttons above the formula bar: workspace, grid size, and the Names panel toggle.

import type { AppState } from "../state/appState.ts";
import type { Workspaces } from "../state/workspaces.ts";
import { el } from "./elements.ts";
import { openWorkspaceMenu } from "./workspaceMenu.ts";
import { openSizeMenu } from "./sizeMenu.ts";

export interface ToolbarDom { root: HTMLElement; workspace: HTMLButtonElement; size: HTMLButtonElement; names: HTMLButtonElement }

export function buildToolbar(state: AppState, ws: Workspaces | null, toggleNames: () => void): ToolbarDom {
  const root = el("div", "toolbar");
  const workspace = el("button", "tool workspace-button");
  workspace.title = "Workspaces";
  const size = el("button", "tool size-button");
  size.title = "Grid size";
  const names = el("button", "tool names-button", "Names");
  names.title = "Named ranges and functions";
  if (ws) workspace.addEventListener("click", () => openWorkspaceMenu(workspace, state, ws));
  size.addEventListener("click", () => openSizeMenu(size, state));
  names.addEventListener("click", toggleNames);
  root.append(workspace, size, names);
  return { root, workspace, size, names };
}

export function paintToolbar(t: ToolbarDom, state: AppState, namesOpen: boolean): void {
  t.workspace.textContent = `${state.wb.name} ▾`;
  t.size.textContent = `${state.wb.rows}×${state.wb.cols}`;
  t.names.classList.toggle("on", namesOpen);
}
