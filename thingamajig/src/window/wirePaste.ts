// Pasting several copied cells into column 3 fills the rows below too, one value per row.

import { splitPaste } from "../values/splitPaste.ts";
import type { RowView } from "./rowView.ts";

export function wirePaste(body: HTMLElement, rows: () => RowView[], done: (message: string) => void): void {
  body.addEventListener("paste", (e) => {
    const list = rows();
    const start = list.findIndex((r) => r.input === e.target);
    const text = e.clipboardData?.getData("text/plain") ?? "";
    if (start < 0 || !/[\t\n]/.test(text.trimEnd())) return; // one value: let the browser paste as usual
    e.preventDefault();
    try {
      const values = splitPaste(text);
      const fits = list.slice(start, start + values.length);
      fits.forEach((row, i) => { row.input.value = values[i]; });
      const extra = values.length - fits.length;
      done(extra ? `Pasted ${fits.length}. ${extra} more didn't fit in the rows below.` : `Pasted ${fits.length} values.`);
    } catch (err) {
      done((err as Error).message);
    }
  });
}
