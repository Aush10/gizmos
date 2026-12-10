// Puts the whole Gizmo window together inside `root` and keeps it drawn as the state changes.

import type { AppState } from "../state/appState.ts";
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

export function mountApp(root: HTMLElement, state: AppState): void {
  root.classList.add("gizmo");
  const top = el("div", "topbar");
  const bar = { address: el("div", "address"), input: el("input", "formula") };
  bar.input.spellcheck = false;
  bar.input.setAttribute("aria-label", "Formula");
  const barRow = el("div", "formula-bar");
  barRow.append(bar.address, el("span", "fx", "fx"), bar.input);
  top.append(barRow);

  const wrap = el("div", "grid-wrap");
  const editor = el("input", "cell-editor");
  editor.spellcheck = false;
  editor.hidden = true;
  const handle = el("div", "fill-handle");
  const menu = el("div", "dropdown-menu");
  menu.hidden = true;
  let dom: GridDom = buildGrid(state.wb.rows, state.wb.cols);
  wrap.append(dom.table, editor, handle, menu);

  const status = { message: el("span", "message"), stats: el("span", "stats") };
  const statusRow = el("div", "status-bar");
  statusRow.append(status.message, status.stats);
  root.replaceChildren(top, wrap, statusRow);

  const render = () => {
    if (dom.rows !== state.wb.rows || dom.cols !== state.wb.cols) {
      const next = buildGrid(state.wb.rows, state.wb.cols);
      dom.table.replaceWith(next.table);
      dom = next;
    }
    paintGrid(dom, state);
    paintFormulaBar(bar, state);
    paintStatus(status, state);
    placeCellEditor(editor, dom, state);
    placeFillHandle(handle, dom, state);
    if (!state.edit && (document.activeElement === editor || document.activeElement === document.body)) wrap.focus();
    dom.cells[state.sel.active.row][state.sel.active.col].scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  wrap.tabIndex = 0;
  state.onChange(render);
  wireKeys(root, state, [editor, bar.input]);
  wireMouse(() => dom, wrap, handle, menu, state);
  wireClipboard(state, [editor, bar.input]);
  wireFormulaBar(bar.input, editor, state);
  render();
  wrap.focus();
}
