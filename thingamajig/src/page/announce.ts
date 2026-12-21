// Wraps a change in the events a real edit makes: focus, input, change, blur.

export function announce(el: HTMLElement, change: () => void): void {
  focusEvents(el, "focus", "focusin");
  change();
  el.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "insertReplacementText" }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  focusEvents(el, "blur", "focusout");
}

function focusEvents(el: HTMLElement, plain: string, bubbling: string): void {
  el.dispatchEvent(new FocusEvent(plain, { composed: true }));
  el.dispatchEvent(new FocusEvent(bubbling, { bubbles: true, composed: true }));
}
