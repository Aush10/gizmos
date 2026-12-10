import { test } from "node:test";
import assert from "node:assert/strict";
import { AppState } from "../src/state/appState.ts";
import { Workbook } from "../src/engine.ts";
import { canInsertRef, insertRef } from "../src/state/referenceInsert.ts";
import { keyToAction } from "../src/state/keyToAction.ts";

const fresh = () => new AppState(new Workbook("t", 5, 5));

test("extras on the selection, all undoable", () => {
  const s = fresh();
  s.wb.setCell("A1", "0.5");
  s.wb.setCell("A2", "2");
  s.dispatch({ type: "select", row: 0, col: 0 });
  s.dispatch({ type: "select", row: 1, col: 0, extend: true });
  s.dispatch({ type: "setFormat", format: "percent" });
  assert.equal(s.grid[0][0].display, "50.00%");
  s.dispatch({ type: "addRule", rule: { type: "greater", value: "1", style: { fill: "#f00" } } });
  assert.deepEqual(s.grid[1][0].style, { fill: "#f00" });
  assert.equal(s.wb.conditionalFormats.rules[0].range, "A1:A2");
  s.dispatch({ type: "select", row: 0, col: 1 });
  s.dispatch({ type: "setCheckbox", on: true });
  assert.equal(s.grid[0][1].checkbox, true);
  s.dispatch({ type: "select", row: 0, col: 2 });
  s.dispatch({ type: "setDropdown", rule: { kind: "list", items: [], strict: true } });
  assert.match(s.message!.text, /at least one/);
  s.dispatch({ type: "setDropdown", rule: { kind: "range", range: "A1:A2", strict: true } });
  assert.deepEqual(s.grid[0][2].dropdown, ["0.5", "2"]);
  s.dispatch({ type: "undo" });
  s.dispatch({ type: "undo" });
  s.dispatch({ type: "undo" });
  assert.equal(s.wb.conditionalFormats.rules.length, 0);
  s.dispatch({ type: "select", row: 0, col: 0 });
  s.dispatch({ type: "clearExtras" });
  assert.equal(s.grid[0][0].display, "0.5");
});

test("dropdown choices from a range show what the cells show", () => {
  const s = fresh();
  s.wb.setCell("D1", "Red");
  s.wb.setCell("D2", "Blue");
  s.dispatch({ type: "setDropdown", rule: { kind: "range", range: "D1:D3", strict: false } });
  assert.deepEqual(s.grid[0][0].dropdown, ["Red", "Blue"]);
});

test("click-to-reference only where a reference can go", () => {
  assert.equal(canInsertRef("=", 1), true);
  assert.equal(canInsertRef("=SUM(", 5), true);
  assert.equal(canInsertRef("=A1+", 4), true);
  assert.equal(canInsertRef("=SUM(A1, ", 9), true);
  assert.equal(canInsertRef("=Budget!", 8), true);
  assert.equal(canInsertRef("=A1", 3), false);
  assert.equal(canInsertRef('="+', 3), false);
  assert.equal(canInsertRef("hello+", 6), false);
  assert.deepEqual(insertRef("=SUM()", 5, "A1"), { text: "=SUM(A1)", caret: 7, start: 5 });
  assert.deepEqual(insertRef("=SUM(A1)", 7, "A1:B3", 2), { text: "=SUM(A1:B3)", caret: 10, start: 5 });
});

test("arrows finish a typed-over edit, but not an F2 edit", () => {
  assert.deepEqual(keyToAction({ key: "ArrowRight" }, true, true), { type: "commitEdit", then: "right" });
  assert.equal(keyToAction({ key: "ArrowRight" }, true, false), null);
  const s = fresh();
  s.dispatch({ type: "startEdit", initial: "7" });
  assert.equal(s.edit?.quick, true);
  s.dispatch({ type: "cancelEdit" });
  s.dispatch({ type: "startEdit" });
  assert.equal(s.edit?.quick, false);
});
