// Converting copied cells to and from plain text (tab between columns, new line between rows),
// so copying to and from Sheets, Excel or a text editor works.

export function cellsToText(cells: string[][]): string {
  return cells.map((row) => row.join("\t")).join("\n");
}

export function textToCells(text: string): string[][] {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");
  return lines.map((line) => line.split("\t"));
}
