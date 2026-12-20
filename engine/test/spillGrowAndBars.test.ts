import { test } from "node:test";
import assert from "node:assert/strict";
import { Workbook, growForSpills, MAX_ROWS } from "../src/index.ts";

test("the grid grows to fit a spill that runs past the edge", () => {
  const wb = new Workbook("t", 3, 3);
  wb.setCell("B2", "=SEQUENCE(6, 4)");
  assert.match(String(wb.explain("B2")), /doesn't fit/);
  assert.deepEqual(growForSpills(wb), { rows: 7, cols: 5 });
  assert.equal(wb.getDisplay("E7"), "24");
  assert.equal(growForSpills(wb), null); // already fits: nothing to do
});

test("growing stops at the biggest grid and never shrinks", () => {
  const wb = new Workbook("t", 10, 10);
  wb.setCell("A1", "=SEQUENCE(80)");
  assert.deepEqual(growForSpills(wb), { rows: MAX_ROWS, cols: 10 });
  assert.notEqual(wb.explain("A1"), null); // still too tall to show
  wb.setCell("A1", "=SEQUENCE(2)");
  assert.equal(growForSpills(wb), null);
  assert.equal(wb.rows, MAX_ROWS);
});

test("a spill blocked by another cell doesn't grow the grid past what it needs", () => {
  const wb = new Workbook("t", 5, 5);
  wb.setCell("A1", "=SEQUENCE(3)");
  wb.setCell("A2", "x");
  assert.equal(growForSpills(wb), null);
});

test("data bars: longest bar for the biggest number, none for text or blanks", () => {
  const wb = new Workbook("t", 5, 2);
  for (const [a, v] of [["A1", "5"], ["A2", "10"], ["A3", "hi"], ["A4", "0"]]) wb.setCell(a, v);
  wb.conditionalFormats.add({ range: "A1:A5", type: "dataBar", style: { fill: "#6fa8dc" } });
  const g = wb.grid();
  assert.deepEqual(g[0][0].bar, { fraction: 0.5, colour: "#6fa8dc" });
  assert.equal(g[1][0].bar?.fraction, 1);
  assert.equal(g[2][0].bar, null);
  assert.equal(g[3][0].bar?.fraction, 0);
  assert.equal(g[4][0].bar, null);
  assert.equal(g[0][1].bar, null); // outside the range
  assert.equal(g[0][0].style, null); // a bar rule doesn't colour the cell
});

test("data bars follow spilled values and survive save/load", async () => {
  const { workbookToFile, workbookFromFile } = await import("../src/storage/workspaceFormat.ts");
  const wb = new Workbook("t", 4, 1);
  wb.setCell("A1", "=SEQUENCE(4)");
  wb.conditionalFormats.add({ range: "A1:A4", type: "dataBar", style: { fill: "#93c47d" } });
  const back = workbookFromFile(JSON.parse(JSON.stringify(workbookToFile(wb))));
  assert.equal(back.grid()[1][0].bar?.fraction, 0.5);
});
