// Replaces the text in a rich text box (the kind with bold and italics) through the browser's own editing command.

export function putRich(el: HTMLElement, value: string): string {
  el.focus();
  const all = document.createRange();
  all.selectNodeContents(el);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(all);
  if (!document.execCommand("insertText", false, value)) throw new Error("This text box didn't accept the text.");
  el.blur();
  return value.trim();
}
