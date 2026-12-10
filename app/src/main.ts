// Starts Gizmo in the browser: opens the last workspace (or a new one), draws it, and autosaves.

import { Workbook, WorkspaceStore } from "./engine.ts";
import { AppState } from "./state/appState.ts";
import { BrowserStorage } from "./storage/browserStorage.ts";
import { startAutosave, LAST_OPEN_KEY } from "./storage/autosave.ts";
import { mountApp } from "./view/mountApp.ts";

async function start(): Promise<void> {
  const store = new WorkspaceStore(new BrowserStorage());
  const library = await store.loadLibrary();
  const last = localStorage.getItem(LAST_OPEN_KEY);
  let wb: Workbook;
  try {
    wb = last ? await store.open(last, library) : new Workbook("Untitled", 5, 5, library);
  } catch {
    wb = new Workbook("Untitled", 5, 5, library);
  }
  const state = new AppState(wb);
  mountApp(document.getElementById("app")!, state);
  startAutosave(state, store, localStorage);
  (window as unknown as { gizmo: unknown }).gizmo = { state, store }; // handy for testing and debugging
}

start();
