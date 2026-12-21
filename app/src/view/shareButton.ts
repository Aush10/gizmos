// Desktop only: the 🔗 button that lets the Thingamajig browser extension read Gizmo's cells.

import type { AppState } from "../state/appState.ts";
import type { Workspaces } from "../state/workspaces.ts";
import { CellSharing } from "../share/cellSharing.ts";
import { el } from "./elements.ts";

export function shareButton(state: AppState, ws: Workspaces): HTMLButtonElement {
  const sharing = new CellSharing(state, ws);
  const button = el("button", "tool share-button", "🔗");
  const paint = () => {
    button.classList.toggle("on", sharing.on);
    button.title = sharing.on ? "Sharing cells with Thingamajig (click to stop)" : "Share cells with Thingamajig";
  };
  const run = async (work: () => Promise<void>) => {
    try {
      await work();
    } catch (e) {
      state.dispatch({ type: "showMessage", kind: "error", text: e instanceof Error ? e.message : String(e) });
    }
    paint();
  };
  button.addEventListener("click", () => void run(() => sharing.set(!sharing.on)));
  paint();
  void run(() => sharing.restore());
  return button;
}
