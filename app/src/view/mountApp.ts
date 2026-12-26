// Puts the whole Gizmo window together inside `root` and keeps it drawn as the state changes.

import type { AppState } from "../state/appState.ts";
import type { Workspaces } from "../state/workspaces.ts";
import { trackedCells } from "../state/cellTracker.ts";
import { buildTrackerRow, paintTrackerRow } from "./trackerRow.ts";
import { openGizmoMenu, type GizmoMenuParts } from "./gizmoMenu.ts";
import { desktopToggles } from "./desktopToggles.ts";
import { wireRightClick } from "./wireRightClick.ts";
import { renderNamesPanel } from "./namesPanel.ts";
import { SuggestionBox } from "./suggestionList.ts";
import { referenceClicks } from "./wireReferenceClicks.ts";
import { openCellMenu } from "./cellMenu.ts";
import { placeCopyMarker } from "./copyMarker.ts";
import { el } from "./elements.ts";
import { buildGrid, type GridDom } from "./buildGrid.ts";
import { paintGrid } from "./paintGrid.ts";
import { paintFormulaBar } from "./formulaBar.ts";
import { paintStatus } from "./statusBar.ts";
import { placeCellEditor } from "./cellEditor.ts";
import { placeFillHandle } from "./fillHandle.ts";
import { wireKeys } from "./wireKeys.ts";
import { wireMouse } from "./wireMouse.ts";
import { wireClipboard } from "./wireClipboard.ts";
import { wireFormulaBar } from "./wireFormulaBar.ts";

export function mountApp(root: HTMLElement, state: AppState, ws: Workspaces | null = null): void {
  root.classList.add("gizmo");
  const top = el("div", "topbar");
  let namesOpen = false;
  const namesPanel = el("aside", "names-panel");
  namesPanel.hidden = true;
  const toggleNames = () => {
    namesOpen = !namesOpen;
    namesPanel.hidden = !namesOpen;
    delete namesPanel.dataset.signature;
    render();
  };
  const menuParts: GizmoMenuParts = {
    state, ws, names: { isOpen: () => namesOpen, toggle: toggleNames }, desktop: desktopToggles(state, ws),
  };
  const bar = { address: el("div", "address"), input: el("input", "formula") };
  bar.input.spellcheck = false;
  bar.input.setAttribute("aria-label", "Formula");
  const barRow = el("div", "formula-bar");
  barRow.append(bar.address, el("span", "fx", "fx"), bar.input);
  const tracker = buildTrackerRow();
  top.append(barRow, tracker);

  const wrap = el("div", "grid-wrap");
  const editor = el("input", "cell-editor");
  editor.spellcheck = false;
  editor.hidden = true;
  const handle = el("div", "fill-handle");
  const copyMarker = el("div", "copy-marker");
  copyMarker.hidden = true;
  const menu = el("div", "dropdown-menu");
  menu.hidden = true;
  let dom: GridDom = buildGrid(state.wb.rows, state.wb.cols);
  wrap.append(dom.table, copyMarker, editor, handle, menu);

  const status = { message: el("span", "message"), stats: el("span", "stats") };
  const statusRow = el("div", "status-bar");
  statusRow.append(status.message, status.stats);
  const main = el("div", "main");
  main.append(wrap, namesPanel);
  const suggestions = new SuggestionBox(state);
  root.replaceChildren(top, main, statusRow);
  document.body.appendChild(suggestions.box);

  const render = () => {
    if (dom.rows !== state.wb.rows || dom.cols !== state.wb.cols) {
      const next = buildGrid(state.wb.rows, state.wb.cols);
      dom.table.replaceWith(next.table);
      dom = next;
    }
    const tracked = trackedCells(state);
    paintGrid(dom, state, tracked);
    paintFormulaBar(bar, state);
    paintTrackerRow(tracker, tracked, state);
    paintStatus(status, state);
    placeCellEditor(editor, dom, state);
    placeFillHandle(handle, dom, state);
    placeCopyMarker(copyMarker, dom, state);
    if (namesOpen) renderNamesPanel(namesPanel, state, toggleNames);
    if (!state.edit) suggestions.hide();
    if (!state.edit && (document.activeElement === editor || document.activeElement === document.body)) wrap.focus();
    dom.cells[state.sel.active.row][state.sel.active.col].scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  wrap.tabIndex = 0;
  state.onChange(render);
  const menuKey = (e: KeyboardEvent) => {
    if (state.edit || !(e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey))) return false;
    e.preventDefault();
    const td = dom.cells[state.sel.active.row][state.sel.active.col].getBoundingClientRect();
    openCellMenu(menuParts, td.left + 8, td.bottom);
    return true;
  };
  wireKeys(root, state, [editor, bar.input], (e) => suggestions.handleKey(e) || menuKey(e));
  for (const input of [editor, bar.input]) input.addEventListener("input", () => suggestions.update(input));
  wireMouse(() => dom, wrap, handle, menu, state, {
    refs: referenceClicks(state, editor, bar.input),
    contextMenu: (_r, _c, x, y) => openCellMenu(menuParts, x, y),
  });
  wireRightClick(root, state, (x, y) => openGizmoMenu(menuParts, x, y));
  wireClipboard(state, [editor, bar.input]);
  wireFormulaBar(bar.input, editor, state);
  render();
  wrap.focus();
}
