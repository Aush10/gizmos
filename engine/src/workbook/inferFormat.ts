// Guesses when a formula's result is a date, like Sheets does:
// =TODAY(), =DATE(...), =TODAY()+7 show as dates; =TODAY()-A1 (date minus date) stays a number.

import type { Node } from "../parser/astNodes.ts";
import type { CellFormat } from "../format/cellFormat.ts";

const DATE_FUNCTIONS = new Set(["TODAY", "DATE", "DATEVALUE", "EDATE", "EOMONTH"]);
const DATETIME_FUNCTIONS = new Set(["NOW"]);

export function inferFormat(node: Node): CellFormat | null {
  if (node.kind === "call" && node.callee.kind === "name") {
    const name = node.callee.name.toUpperCase();
    if (DATE_FUNCTIONS.has(name)) return "date";
    if (DATETIME_FUNCTIONS.has(name)) return "datetime";
    return null;
  }
  if (node.kind === "binary" && (node.op === "+" || node.op === "-")) {
    const left = inferFormat(node.left), right = inferFormat(node.right);
    if (node.op === "+" && (left === null) !== (right === null)) return left ?? right;
    if (node.op === "-" && left && !right) return left;
  }
  return null;
}
