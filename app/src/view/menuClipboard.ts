// Cut, Copy and Paste from a menu. Unlike Ctrl+C and Ctrl+V these get no clipboard event from the browser,
// so they write and read the system clipboard directly.

import type { AppState } from "../state/appState.ts";

export async function menuCopy(state: AppState, kind: "copy" | "cut"): Promise<void> {
  state.dispatch({ type: kind });
  try {
    await navigator.clipboard.writeText(state.copiedText ?? "");
  } catch {
    state.dispatch({ type: "showMessage", kind: "error", text: "Couldn't reach the clipboard. Try Ctrl+C or Ctrl+X instead" });
  }
}

export async function menuPaste(state: AppState): Promise<void> {
  let text: string | undefined;
  try {
    text = await navigator.clipboard.readText();
  } catch {
    text = undefined; // not allowed to look: paste what was last copied inside Gizmo
  }
  state.dispatch({ type: "paste", text });
}
