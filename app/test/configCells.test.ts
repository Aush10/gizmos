// Configuration cells (^^) in the window's state: size, suggestions, clicking cells, sharing.

import { test } from "node:test";
import assert from "node:assert/strict";
import { Workbook } from "../src/engine.ts";
import { AppState } from "../src/state/appState.ts";
import { suggest, applySuggestion, catalogFor } from "../src/state/autocomplete.ts";
import { canInsertRef } from "../src/state/referenceInsert.ts";
import { shareSnapshot } from "../src/share/shareSnapshot.ts";

function type(s: AppState, text: string): void {
  s.dispatch({ type: "startEdit", initial: text });
  s.dispatch({ type: "commitEdit" });
}

test("typing ^^size(20,20) resizes the grid; one undo puts it back", () => {
  const s = new AppState(new Workbook("t", 5, 5));
  type(s, "^^size(20,20)");
  assert.deepEqual([s.wb.rows, s.wb.cols, s.grid.length], [20, 20, 20]);
  s.dispatch({ type: "undo" });
  assert.deepEqual([s.wb.rows, s.wb.cols, s.wb.getInput("A1")], [5, 5, ""]);
});

test("a size that would cut off filled cells is refused and the typing stays open to fix", () => {
  const s = new AppState(new Workbook("t", 5, 5));
  s.wb.setCell("E5", "keep");
  type(s, "^^size(2,2)");
  assert.match(s.message?.text ?? "", /E5/);
  assert.equal(s.edit?.text, "^^size(2,2)");
  assert.equal(s.wb.rows, 5);
});

test("a smaller size still leaves room for a spill", () => {
  const s = new AppState(new Workbook("t", 6, 3));
  s.wb.setCell("B1", "=SEQUENCE(4)");
  type(s, "^^size(2,2)");
  assert.deepEqual([s.wb.rows, s.wb.cols], [4, 2]);
});

test("suggestions after ^^: commands first, then places, then colours", () => {
  const catalog = catalogFor(new Workbook("t"));
  const names = (t: string) => suggest(t, t.length, catalog)?.items.map((i) => i.name) ?? [];
  assert.deepEqual(names("^^ co"), ["color"]);
  assert.deepEqual(names("^^ color(b"), ["BG"]);
  assert.deepEqual(names("^^ color(u"), ["under"]);
  assert.deepEqual(names("^^ color(under(2,3), b"), ["BK", "BL", "BR"]);
  assert.deepEqual(names("^^ bargrid(5,5,b"), ["BK", "BL", "BR"]);
  assert.deepEqual(names("^^ size(s"), []);
  assert.ok(names("=su").includes("SUM") && !names("=co").includes("color"));
  const list = suggest("^^ color(b", 10, catalog)!;
  assert.equal(applySuggestion("^^ color(b", 10, list, list.items[0]).text, "^^ color(BG");
});

test("clicking a cell fills in a range inside the brackets only", () => {
  assert.equal(canInsertRef("^^ color(", 9), true);
  assert.equal(canInsertRef("^^ ", 3), false);
});

test("set-up lines aren't shared with Thingamajig", () => {
  const s = new AppState(new Workbook("t", 2, 2));
  type(s, "^^ color(BG, WH)");
  type(s, "7");
  assert.deepEqual(shareSnapshot(s.wb, s.grid, [s.wb]).workspaces[0].cells, { A2: { text: "7" } });
});
