// Saves the open workspace a moment after each change, and remembers which one was open last.

import type { WorkspaceStore } from "../engine.ts";
import type { AppState } from "../state/appState.ts";

export const LAST_OPEN_KEY = "gizmo:last-open";

export function startAutosave(state: AppState, store: WorkspaceStore, prefs: Storage | null, delayMs = 400): void {
  let savedVersion = state.contentVersion;
  let savedName = state.wb.name;
  let timer: ReturnType<typeof setTimeout> | null = null;
  state.onChange(() => {
    if (state.contentVersion === savedVersion && state.wb.name === savedName) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      timer = null;
      savedVersion = state.contentVersion;
      savedName = state.wb.name;
      await store.save(state.wb);
      prefs?.setItem(LAST_OPEN_KEY, state.wb.name);
    }, delayMs);
  });
}
