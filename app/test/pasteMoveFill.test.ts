// Paste, moving cells and keyboard fills, as the window's state sees them.

import { test } from "node:test";
import assert from "node:assert/strict";
import { AppState } from "../src/state/appState.ts";
import { Workbook } from "../src/engine.ts";
import { keyToAction } from "../src/state/keyToAction.ts";
import { textToCells, cellsToText } from "../src/state/clipboardText.ts";
import { moveTarget } from "../src/state/moveTarget.ts";

function book(cells: Record<string, string>, rows = 5, cols = 5): AppState {
  const wb = new Workbook("t", rows, cols);
  for (const [k, v] of Object.entries(cells)) wb.setCell(k, v);
  return new AppState(wb);
}
const select = (s: AppState, r1: number, c1: number, r2 = r1, c2 = c1) => {
  s.dispatch({ type: "select", row: r1, col: c1 });
  s.dispatch({ type: "select", row: r2, col: c2, extend: true });
};

test("clipboard keys are left for the browser, or its copy event never comes", () => {
  for (const key of ["c", "x", "v"]) assert.equal(keyToAction({ key, mod: true }, false), null);
});

test("our own cells are recognised after Windows changes the line ends", () => {
  const s = book({ A1: "5", A2: "=A1*2" });
  select(s, 0, 0, 1, 0);
  s.dispatch({ type: "copy" });
  select(s, 0, 2);
  s.dispatch({ type: "paste", text: s.copiedText!.replace(/\n/g, "\r\n") });
  assert.equal(s.wb.getInput("C2"), "=C1*2");
  assert.equal(s.selectionText, "C1:C2");
});

test("a big paste grows the grid in one undo step; an empty clipboard changes nothing", () => {
  const s = book({ A1: "x" });
  select(s, 3, 3);
  s.dispatch({ type: "paste", text: "1\t2\t3\n4\t5\t6\n7\t8\t9" });
  assert.deepEqual([s.wb.rows, s.wb.cols], [6, 6]);
  assert.match(s.message!.text, /grew to 6x6/);
  s.dispatch({ type: "undo" });
  assert.deepEqual([s.wb.rows, s.wb.cols], [5, 5]);
  select(s, 0, 0);
  s.dispatch({ type: "paste", text: "" });
  assert.equal(s.wb.getInput("A1"), "x");
});

test("clipboard text: quoted cells from Sheets, uneven rows", () => {
  assert.deepEqual(textToCells('"a\nb"\tc\r\nd\r\n'), [["a\nb", "c"], ["d", ""]]);
  assert.deepEqual(textToCells('"say ""hi"""\t"plain"\t6" pipe'), [['say "hi"', '"plain"', '6" pipe']]);
  assert.deepEqual(textToCells(cellsToText([["a\tb", 'c"d'], ["", "e"]])), [["a\tb", 'c"d'], ["", "e"]]);
});

test("moving a block: stays under the mouse, grows the grid, undoes in one step", () => {
  assert.deepEqual(moveTarget({ r1: 1, c1: 1, r2: 2, c2: 2 }, { row: 2, col: 2 }, { row: 0, col: 4 }), { row: 0, col: 3 });
  const s = book({ A1: "1", A2: "2", B1: "=A1" });
  select(s, 0, 0, 1, 0);
  s.dispatch({ type: "moveCells", toRow: 4, toCol: 2 });
  assert.equal(s.wb.rows, 6);
  assert.equal(s.wb.getInput("B1"), "=C5");
  assert.equal(s.selectionText, "C5:C6");
  s.dispatch({ type: "undo" });
  assert.deepEqual(s.wb.inputs(), { A1: "1", A2: "2", B1: "=A1" });
});

test("Enter fills a block, or edits when there's nothing to fill; Ctrl+Enter fills what you typed", () => {
  const s = book({ A1: "1", A2: "2" });
  select(s, 0, 0, 4, 0);
  s.dispatch(keyToAction({ key: "Enter" }, false)!);
  assert.equal(s.wb.getInput("A5"), "5");
  assert.equal(s.edit, null);
  s.dispatch({ type: "fillOrEdit" });
  assert.equal((s.edit as { text: string } | null)?.text, "1");
  s.dispatch({ type: "cancelEdit" });
  select(s, 0, 1, 4, 1);
  s.dispatch({ type: "startEdit", initial: "=A1*2" });
  s.dispatch(keyToAction({ key: "Enter", mod: true }, true)!);
  assert.equal(s.wb.getInput("B5"), "=A5*2");
  assert.equal(s.selectionText, "B1:B5");
  select(s, 0, 2, 4, 2);
  s.dispatch(keyToAction({ key: "r", mod: true }, false)!);
  assert.equal(s.wb.getInput("C5"), "=B5*2");
});
