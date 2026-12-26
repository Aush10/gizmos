import { test } from "node:test";
import assert from "node:assert/strict";
import { AppState } from "../src/state/appState.ts";
import { trackedCells, isTracked } from "../src/state/cellTracker.ts";
import { SheetLinks, Workbook } from "../src/engine.ts";

const show = (s: AppState) => trackedCells(s).map((t) => `${t.label} ${t.shows}`);

test("tracks values, errors, empty cells and cells outside the grid", () => {
  const wb = new Workbook("Main", 5, 5);
  wb.setCell("A1", "5");
  wb.setCell("A2", "=1/0");
  wb.setCell("C1", "=A1+A2+A3+Z9+SUM(A1:A2)+SUM(B1:B3)");
  const s = new AppState(wb);
  assert.deepEqual(show(s), []);
  s.dispatch({ type: "select", row: 0, col: 2 });
  assert.deepEqual(show(s), ["A1 5", "A2 #DIV/0!", "A3 empty", "Z9 #REF!", "A1:A2 A2 #DIV/0!", "B1:B3 3 cells"]);
  assert.equal(isTracked(trackedCells(s), 1, 1), true);
  assert.equal(isTracked(trackedCells(s), 4, 4), false);
});

test("follows typing before Enter, and other workspaces", () => {
  const links = new SheetLinks();
  const main = new Workbook("Main", 5, 5), trip = new Workbook("Trip", 5, 5);
  links.add(main); links.add(trip);
  trip.setCell("A1", "9");
  const s = new AppState(main);
  s.dispatch({ type: "startEdit", initial: "=Trip!A1+Gone!B1+" });
  assert.deepEqual(show(s), ["Trip!A1 9", "Gone!B1 #REF!"]);
  assert.equal(isTracked(trackedCells(s), 0, 0), false);
});
