// Keyboard: turns key presses into actions. Typing a character on a selected cell starts editing with it.

import type { AppState } from "../state/appState.ts";
import { keyToAction } from "../state/keyToAction.ts";

/** `before` gets first look at each key (the autocomplete list uses it); returning true stops here. */
export function wireKeys(root: HTMLElement, state: AppState, inputs: HTMLInputElement[], before?: (e: KeyboardEvent) => boolean): void {
  root.addEventListener("keydown", (e) => {
    if (before?.(e)) return;
    const inInput = inputs.includes(e.target as HTMLInputElement);
    if (!inInput && e.target instanceof HTMLInputElement) return; // some other text box (e.g. a panel)
    const editing = inInput && state.edit !== null;
    const quick = editing && state.edit?.where === "cell" && !!state.edit.quick;
    const action = keyToAction({ key: e.key, shift: e.shiftKey, mod: e.ctrlKey || e.metaKey, alt: e.altKey }, editing, quick);
    if (!action) return;
    e.preventDefault();
    state.dispatch(action);
  });
}
