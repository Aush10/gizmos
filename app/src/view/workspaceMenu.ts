// The workspace button (shows the current name). Its menu switches, creates, renames and deletes workspaces.

import type { AppState } from "../state/appState.ts";
import type { Workspaces } from "../state/workspaces.ts";
import { el } from "./elements.ts";
import { openPopover, inlineForm } from "./popover.ts";

export function openWorkspaceMenu(button: HTMLElement, state: AppState, ws: Workspaces): void {
  openPopover(button, (panel, close) => {
    const showList = () => {
      panel.replaceChildren();
      for (const name of ws.names()) {
        const item = el("button", "menu-item" + (name === state.wb.name ? " current" : ""), name);
        item.addEventListener("click", () => { close(); state.load(ws.get(name)!); });
        panel.appendChild(item);
      }
      panel.appendChild(el("hr"));
      const action = (text: string, run: () => void) => {
        const b = el("button", "menu-item action", text);
        b.addEventListener("click", run);
        panel.appendChild(b);
      };
      action("+ New workspace", () => panel.replaceChildren(inlineForm("Name", ws.freeName(), "Create", async (name) => {
        const wb = await ws.create(name, state.wb.rows, state.wb.cols);
        close();
        state.load(wb);
      })));
      action("Rename…", () => panel.replaceChildren(inlineForm("New name", state.wb.name, "Rename", async (name) => {
        await ws.rename(state.wb, name);
        close();
        state.dispatch({ type: "recalc" });
      })));
      if (ws.names().length > 1) action(`Delete "${state.wb.name}"…`, () => {
        const confirm = el("div", "confirm");
        const yes = el("button", "danger", "Delete");
        const no = el("button", "", "Keep it");
        confirm.append(el("p", "", `Delete "${state.wb.name}" for good? Formulas in other workspaces that use it will show #REF!.`), yes, no);
        yes.addEventListener("click", async () => { const next = await ws.remove(state.wb.name); close(); state.load(next); });
        no.addEventListener("click", showList);
        panel.replaceChildren(confirm);
      });
    };
    showList();
  }, "workspace-menu");
}
