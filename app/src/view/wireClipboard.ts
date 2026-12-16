// Copy, cut and paste through the system clipboard, so cells move to and from Sheets, Excel or text.

import type { AppState } from "../state/appState.ts";

export function wireClipboard(state: AppState, inputs: HTMLInputElement[]): void {
  const typing = (e: Event) => inputs.includes(e.target as HTMLInputElement) && state.edit !== null;
  for (const kind of ["copy", "cut"] as const) {
    document.addEventListener(kind, (e) => {
      if (typing(e) || (e.target instanceof HTMLInputElement && !inputs.includes(e.target))) return;
      state.dispatch({ type: kind });
      if (state.copiedText !== null) e.clipboardData?.setData("text/plain", state.copiedText);
      e.preventDefault();
    });
  }
  document.addEventListener("paste", (e) => {
    if (typing(e) || (e.target instanceof HTMLInputElement && !inputs.includes(e.target))) return;
    const text = e.clipboardData?.getData("text/plain");
    if (text === undefined) return;
    state.dispatch({ type: "paste", text });
    e.preventDefault();
  });
}
