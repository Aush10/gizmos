// Configuration cells: ^^ color(...), ^^ bargrid(...), ^^ size(...).

import { test } from "node:test";
import assert from "node:assert/strict";
import { Workbook, EditHistory, applyingConfigSize, gridConfig } from "../src/index.ts";
import { workbookToFile } from "../src/storage/workspaceFormat.ts";

function sheet(cells: Record<string, string>, rows = 6, cols = 4): Workbook {
  const wb = new Workbook("t", rows, cols);
  for (const [a, v] of Object.entries(cells)) wb.setCell(a, v);
  return wb;
}
const fills = (wb: Workbook) => wb.grid().map((row) => row.map((c) => c.style?.fill ?? "-"));

test("Aush's own examples all read without a problem, with or without a space after ^^", () => {
  for (const line of ["^^ color(BG, WH)", "^^ bargrid (5,5,black,5)", "^^size(20,20)"]) {
    const wb = sheet({ A1: line });
    assert.equal(wb.explain("A1"), null, line);
    assert.equal(wb.getDisplay("A1"), line);
    assert.equal(wb.grid()[0][0].config, true);
  }
});

test("a configuration cell counts as blank in formulas", () => {
  const wb = sheet({ A1: "^^ color(BG, WH)", A2: "4", B1: "=SUM(A1:A2)", B2: "=COUNTA(A1:A2)", B3: "=ISBLANK(A1)", B4: "=A1+1" });
  assert.deepEqual(["B1", "B2", "B3", "B4"].map((a) => wb.getValue(a)), [4, 1, true, 1]);
});

test("color(BG) fills every cell, and text turns readable on dark colours", () => {
  const wb = sheet({ A1: "^^ color(BG, black)" }, 2, 2);
  assert.deepEqual(wb.grid()[1][1].style, { fill: "#000000", text: "#ffffff" });
  wb.setCell("A1", "^^ colour(bg, #ffffff)");
  assert.deepEqual(wb.grid()[1][1].style, { fill: "#ffffff", text: "#1f1f1f" });
});

test("color on a range and a named range sits on top of BG; TM goes back to the window's colour", () => {
  const wb = sheet({ D1: "^^ color(B2:C2, RD)", D2: "^^ color(BG, #111111)", D3: "^^ color(mine, YL, #0000ff)", D4: "^^ color(A1, TM)" }, 4, 4);
  wb.defineNamedRange("mine", "A3:B3");
  const f = fills(wb);
  assert.equal(f[1][1], "#e06666");
  assert.equal(f[1][0], "#111111");
  assert.deepEqual(wb.grid()[2][0].style, { fill: "#ffe599", text: "#0000ff" });
  assert.equal(wb.grid()[0][0].style, null);
});

test("a colour rule that matches wins over configuration colours", () => {
  const wb = sheet({ A1: "^^ color(BG, WH)", B2: "9" });
  wb.conditionalFormats.add({ range: "B2", type: "greater", value: "5", style: { fill: "#93c47d", bold: true } });
  assert.deepEqual(wb.grid()[1][1].style, { fill: "#93c47d", bold: true, text: "#1f1f1f" });
});

test("under() is the cells below, down to the next ^^ cell; stacked ^^ cells share the same area", () => {
  const wb = sheet({ A1: "^^ color(under(), BL)", A2: "^^ bargrid(1, 1, BK, 1, under())", A5: "^^ color(under(), GN)" });
  assert.deepEqual(fills(wb).map((r) => r[0]), ["-", "-", "#6fa8dc", "#6fa8dc", "-", "#93c47d"]);
  assert.deepEqual(fills(wb).map((r) => r[1]), Array(6).fill("-"));
  assert.ok(wb.grid()[2][0].bars?.top && !wb.grid()[1][0].bars);
  wb.setCell("A1", "^^ color(under(2, 3), BL)");
  assert.deepEqual(fills(wb)[2], ["#6fa8dc", "#6fa8dc", "#6fa8dc", "-"]);
  assert.deepEqual(fills(wb)[4], ["-", "-", "-", "-"]);
});

test("under() at the bottom of the grid has nothing to colour, and says nothing", () => {
  const wb = sheet({ A6: "^^ color(under(), BL)" });
  assert.equal(wb.explain("A6"), null);
  assert.ok(fills(wb).flat().every((f) => f === "-"));
});

test("bargrid draws a bar every so many rows and columns, plus the outside", () => {
  const wb = sheet({ A1: "^^ bargrid(5,5,black,5)" }, 12, 11);
  const g = wb.grid(), bar = { colour: "#000000", thickness: 5 };
  assert.deepEqual(g.map((r) => !!r[1].bars?.bottom).flatMap((x, i) => (x ? [i + 1] : [])), [5, 10, 12]);
  assert.deepEqual(g[1].map((c) => !!c.bars?.right).flatMap((x, i) => (x ? [i + 1] : [])), [5, 10, 11]);
  assert.deepEqual(g[0][0].bars, { top: bar, left: bar });
  assert.equal(g[1][1].bars, null);
});

test("bargrid with 0 columns only draws across", () => {
  const g = sheet({ A1: "^^ bargrid(2, 0)" }).grid();
  assert.deepEqual(g[1][0].bars, { bottom: { colour: null, thickness: 2 } });
  assert.equal(g[2][3].bars, null);
});

test("size resizes when the cell changes, undoes in one step, and won't cut off filled cells", () => {
  const wb = sheet({ D6: "x" }), history = new EditHistory(wb);
  const put = (a: string, v: string) => history.record("edit", () => applyingConfigSize(wb, () => wb.setCell(a, v)));
  put("A1", "^^size(20,20)");
  assert.deepEqual([wb.rows, wb.cols], [20, 20]);
  wb.resize(8, 8); // by hand: an unrelated edit leaves it alone
  put("B1", "1");
  assert.deepEqual([wb.rows, wb.cols], [8, 8]);
  assert.throws(() => put("A1", "^^size(3,3)"), /D6/);
  assert.equal(wb.getInput("A1"), "^^size(20,20)");
  history.undo();
  history.undo();
  assert.deepEqual([wb.rows, wb.cols, wb.getInput("A1")], [6, 4, ""]);
});

test("mistakes are explained in plain words", () => {
  const why = (line: string) => sheet({ A1: line }).explain("A1") ?? "";
  assert.match(why("^^"), /Say what to set/);
  assert.match(why("^^ paint(BG, WH)"), /doesn't know "paint"/);
  assert.match(why("^^ color(BG, wurple)"), /isn't a colour/);
  assert.match(why("^^ color(nowhere, RD)"), /isn't a range/);
  assert.match(why("^^ color(BG"), /closing bracket/);
  assert.match(why("^^ color BG WH"), /needs brackets/);
  assert.match(why("^^ size(99, 5)"), /1 to 50/);
  assert.match(why("^^ bargrid(5)"), /Write it as bargrid/);
});

test("several commands fit in one cell, '^^ stays text, and it all saves", () => {
  const wb = sheet({ A1: "^^ color(BG, GY); bargrid(2, 2)", B1: "'^^ color(BG, RD)" });
  assert.equal(gridConfig(wb).bars.length, 1);
  assert.equal(wb.grid()[1][1].style?.fill, "#cccccc");
  assert.equal(wb.getValue("B1"), "^^ color(BG, RD)");
  assert.match(JSON.stringify(workbookToFile(wb)), /\^\^ color\(BG, GY\); bargrid/);
});
