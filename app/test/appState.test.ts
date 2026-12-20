import { test } from "node:test";
import assert from "node:assert/strict";
import { AppState } from "../src/state/appState.ts";
import { Workbook, setCheckbox, setDropdown } from "../src/engine.ts";
import { keyToAction } from "../src/state/keyToAction.ts";
import { selectionStats } from "../src/state/selectionStats.ts";
import { fillTarget } from "../src/state/fillTarget.ts";
import { textToCells, cellsToText } from "../src/state/clipboardText.ts";

const fresh = () => new AppState(new Workbook("t", 5, 5));
const type = (s: AppState, text: string, then: "down" | "right" | "stay" = "down") => {
  s.dispatch({ type: "startEdit", initial: "" });
  s.dispatch({ type: "editText", text });
  s.dispatch({ type: "commitEdit", then });
};

test("typing into cells and moving like Sheets", () => {
  const s = fresh();
  type(s, "5");
  assert.deepEqual(s.sel.active, { row: 1, col: 0 });
  type(s, "=A1*2", "right");
  assert.equal(s.grid[1][0].display, "10");
  assert.deepEqual(s.sel.active, { row: 1, col: 1 });
  s.dispatch({ type: "move", dRow: -5, dCol: -5 });
  assert.deepEqual(s.sel.active, { row: 0, col: 0 });
  s.dispatch({ type: "startEdit" });
  assert.equal(s.edit?.text, "5");
  s.dispatch({ type: "cancelEdit" });
  assert.equal(s.edit, null);
});

test("undo, redo, clear, and error messages", () => {
  const s = fresh();
  type(s, "1");
  type(s, "2");
  s.dispatch({ type: "select", row: 0, col: 0 });
  s.dispatch({ type: "select", row: 1, col: 0, extend: true });
  s.dispatch({ type: "clear" });
  assert.equal(s.grid[0][0].input, "");
  s.dispatch({ type: "undo" });
  assert.equal(s.grid[1][0].input, "2");
  assert.match(s.message!.text, /Undid: Clear A1:A2/);
  s.dispatch({ type: "redo" });
  assert.equal(s.grid[1][0].input, "");
  s.dispatch({ type: "resize", rows: 99, cols: 1 });
  assert.equal(s.message?.kind, "error");
});

test("copy/paste inside Gizmo keeps formulas; outside text pastes as typed", () => {
  const s = fresh();
  type(s, "3");
  type(s, "=A1+1");
  s.dispatch({ type: "select", row: 1, col: 0 });
  s.dispatch({ type: "copy" });
  assert.equal(s.copiedText, "4");
  s.dispatch({ type: "select", row: 2, col: 0 });
  s.dispatch({ type: "paste", text: "4" });
  assert.equal(s.grid[2][0].input, "=A2+1");
  s.dispatch({ type: "select", row: 0, col: 2 });
  s.dispatch({ type: "paste", text: "a\tb\n1\t2\n" });
  assert.equal(s.grid[1][3].input, "2");
});

test("checkboxes, dropdown picks, strict dropdown errors", () => {
  const s = fresh();
  setCheckbox(s.wb, "A1");
  setDropdown(s.wb, "B1", { kind: "list", items: ["Yes", "No"], strict: true });
  s.dispatch({ type: "recalc" });
  s.dispatch({ type: "toggleCheckbox" });
  assert.equal(s.grid[0][0].value, true);
  s.dispatch({ type: "select", row: 0, col: 1 });
  s.dispatch({ type: "pickChoice", value: "No" });
  assert.equal(s.grid[0][1].input, "No");
  s.dispatch({ type: "startEdit", initial: "Nope" });
  s.dispatch({ type: "commitEdit" });
  assert.equal(s.message?.kind, "error");
  assert.ok(s.edit, "edit stays open so the user can fix it");
  s.dispatch({ type: "select", row: 2, col: 2 });
  s.dispatch({ type: "toggleCheckbox" });
  assert.equal(s.edit?.text, " ");
});

test("autofill drag from a selection", () => {
  const s = fresh();
  type(s, "1");
  type(s, "2");
  s.dispatch({ type: "select", row: 0, col: 0 });
  s.dispatch({ type: "select", row: 1, col: 0, extend: true });
  s.dispatch({ type: "fill", toRow: 4, toCol: 1 });
  assert.equal(s.grid[4][0].display, "5");
  assert.equal(s.selectionText, "A1:A5");
  assert.deepEqual(fillTarget({ r1: 1, c1: 1, r2: 1, c2: 1 }, 1, 4), { r1: 1, c1: 1, r2: 1, c2: 4 });
  assert.equal(fillTarget({ r1: 1, c1: 1, r2: 2, c2: 2 }, 2, 2), null);
});

test("keys map to actions the Sheets way", () => {
  assert.deepEqual(keyToAction({ key: "ArrowDown", shift: true }, false), { type: "move", dRow: 1, dCol: 0, extend: true });
  assert.deepEqual(keyToAction({ key: "x" }, false), { type: "startEdit", initial: "x" });
  assert.deepEqual(keyToAction({ key: "z", mod: true }, false), { type: "undo" });
  assert.deepEqual(keyToAction({ key: "Z", mod: true, shift: true }, false), { type: "redo" });
  assert.deepEqual(keyToAction({ key: "Enter" }, true), { type: "commitEdit", then: "down" });
  assert.deepEqual(keyToAction({ key: "Tab", shift: true }, true), { type: "commitEdit", then: "left" });
  assert.equal(keyToAction({ key: "ArrowLeft" }, true), null);
  assert.equal(keyToAction({ key: "Shift" }, false), null);
});

test("selection stats and clipboard text", () => {
  const s = fresh();
  type(s, "2");
  type(s, "4");
  type(s, "x");
  assert.equal(selectionStats(s.grid, { r1: 0, c1: 0, r2: 2, c2: 0 }), "Sum: 6 · Avg: 3 · Count: 3");
  assert.equal(selectionStats(s.grid, { r1: 0, c1: 0, r2: 0, c2: 0 }), "");
  assert.deepEqual(textToCells("a\tb\r\nc\td\r\n"), [["a", "b"], ["c", "d"]]);
  assert.equal(cellsToText([["1", "2"], ["3", "4"]]), "1\t2\n3\t4");
});

test("shift-extending keeps the active cell where it was (like Sheets)", () => {
  const s = fresh();
  s.dispatch({ type: "select", row: 1, col: 1 });
  s.dispatch({ type: "move", dRow: 2, dCol: 1, extend: true });
  assert.deepEqual(s.sel.active, { row: 1, col: 1 });
  assert.equal(s.selectionText, "B2:C4");
  s.dispatch({ type: "move", dRow: 1, dCol: 0 });
  assert.equal(s.selectionText, "B3");
});

test("iterative calculation can be turned on, limited to 5, and undone", () => {
  const s = fresh();
  type(s, "=A1+1");
  assert.equal(s.grid[0][0].display, "#REF!");
  s.dispatch({ type: "setIteration", enabled: true, maxIterations: 3 });
  assert.equal(s.grid[0][0].display, "3");
  s.dispatch({ type: "setIteration", enabled: true, maxIterations: 9 });
  assert.equal(s.message?.kind, "error");
  assert.equal(s.wb.iteration.maxIterations, 3);
  s.dispatch({ type: "undo" });
  assert.equal(s.wb.iteration.enabled, false);
  assert.equal(s.grid[0][0].display, "#REF!");
});

test("typing a formula that spills past the edge grows the grid, in one undo step", () => {
  const s = fresh();
  type(s, "=SEQUENCE(8, 2)");
  assert.equal(s.wb.rows, 8);
  assert.equal(s.grid[7][1].display, "16");
  assert.match(s.message?.text ?? "", /Grid grew to 8x5/);
  s.dispatch({ type: "undo" });
  assert.equal(s.wb.rows, 5);
  assert.equal(s.grid[0][0].input, "");
});

test("shrinking the grid on purpose doesn't grow it straight back", () => {
  const s = fresh();
  type(s, "=SEQUENCE(3)");
  s.dispatch({ type: "resize", rows: 2, cols: 5 });
  assert.equal(s.wb.rows, 2);
  assert.notEqual(s.grid[0][0].error, null);
});

test("data bars from the window, with undo", () => {
  const s = fresh();
  type(s, "2");
  type(s, "4");
  s.dispatch({ type: "select", row: 0, col: 0 });
  s.dispatch({ type: "select", row: 1, col: 0, extend: true });
  s.dispatch({ type: "addRule", rule: { type: "dataBar", style: { fill: "#e06666" } } });
  assert.equal(s.grid[0][0].bar?.fraction, 0.5);
  assert.equal(s.history.nextUndo, "Data bars A1:A2");
  s.dispatch({ type: "undo" });
  assert.equal(s.grid[0][0].bar, null);
});
