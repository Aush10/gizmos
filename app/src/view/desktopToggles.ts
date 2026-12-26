// Desktop app only: the two on/off settings in the right-click menu. "Share with Thingamajig" lets the
// browser extension read Gizmo's cells; "Keep on top" holds the window above others (on at start).

import type { AppState } from "../state/appState.ts";
import type { Workspaces } from "../state/workspaces.ts";
import { CellSharing } from "../share/cellSharing.ts";
import { isDesktop, setPinned } from "../storage/desktopStorage.ts";

interface Toggle { isOn(): boolean; toggle(): void }
export interface DesktopToggles { sharing: Toggle | null; pin: Toggle }

/** Null in a browser. */
export function desktopToggles(state: AppState, ws: Workspaces | null): DesktopToggles | null {
  if (!isDesktop()) return null;
  const run = async (work: () => Promise<unknown>) => {
    try {
      await work();
    } catch (e) {
      state.dispatch({ type: "showMessage", kind: "error", text: e instanceof Error ? e.message : String(e) });
    }
  };

  let pinned = true;
  const pin: Toggle = { isOn: () => pinned, toggle: () => void run(async () => { pinned = await setPinned(!pinned); }) };
  if (!ws) return { sharing: null, pin };

  const sharing = new CellSharing(state, ws);
  void run(() => sharing.restore());
  return { sharing: { isOn: () => sharing.on, toggle: () => void run(() => sharing.set(!sharing.on)) }, pin };
}
