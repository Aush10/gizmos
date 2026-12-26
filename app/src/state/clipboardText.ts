// Converting copied cells to and from plain text (tab between columns, new line between rows),
// so copying to and from Sheets, Excel or a text editor works.

export function cellsToText(cells: string[][]): string {
  return cells.map((row) => row.map(quoteIfNeeded).join("\t")).join("\n");
}

/** The same text whichever way the system writes line ends (Windows turns \n into \r\n on the clipboard). */
export const plainLineEnds = (text: string) => text.replace(/\r\n?/g, "\n");

export function textToCells(text: string): string[][] {
  const src = plainLineEnds(text).replace(/\n$/, "");
  const rows: string[][] = [[]];
  let i = 0;
  while (true) {
    // Sheets and Excel put quotes around a cell that has a line break or tab in it, and double any quote inside.
    const quoted = /^"((?:[^"]|"")*)"(?=[\t\n]|$)/.exec(src.slice(i));
    const isQuoted = quoted && /[\t\n"]/.test(quoted[1]);
    const raw = isQuoted ? quoted[0] : /^[^\t\n]*/.exec(src.slice(i))![0];
    rows[rows.length - 1].push(isQuoted ? quoted[1].replace(/""/g, '"') : raw);
    i += raw.length;
    if (i >= src.length) break;
    if (src[i] === "\n") rows.push([]);
    i++;
  }
  const width = Math.max(...rows.map((r) => r.length));
  return rows.map((r) => [...r, ...Array(width - r.length).fill("")]); // short rows are padded so the block is even
}

const quoteIfNeeded = (text: string) => (/[\t\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
