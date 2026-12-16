// Starts Gizmo (in a browser, or inside the desktop app with real files): opens every saved workspace (showing the last one used), draws it, and autosaves.

import { WorkspaceStore } from "./engine.ts";
import { AppState } from "./state/appState.ts";
import { Workspaces } from "./state/workspaces.ts";
import { BrowserStorage } from "./storage/browserStorage.ts";
import { DesktopStorage, isDesktop } from "./storage/desktopStorage.ts";
import { startAutosave, LAST_OPEN_KEY } from "./storage/autosave.ts";
import { mountApp } from "./view/mountApp.ts";

async function start(): Promise<void> {
  const store = new WorkspaceStore(isDesktop() ? new DesktopStorage() : new BrowserStorage());
  const ws = await Workspaces.load(store);
  const last = localStorage.getItem(LAST_OPEN_KEY);
  const state = new AppState((last && ws.get(last)) || ws.first());
  mountApp(document.getElementById("app")!, state, ws);
  startAutosave(state, store, localStorage);
  (window as unknown as { gizmo: unknown }).gizmo = { state, ws }; // handy for testing and debugging
}

start();
