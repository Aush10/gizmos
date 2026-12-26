// Moving cells (cut/paste and dragging), growing the grid for a paste, and filling from the keyboard.

import { test } from "node:test";
import assert from "node:assert/strict";
import { copyCells, pasteCells, moveCells, fillEmptyCells, fillFromFirst, fillWithText, Workbook, EditHistory } from "../src/index.ts";
import { makeBook } from "./helpers/calc.ts";

test("moving cells takes everything that pointed at them along", () => {
  const wb = makeBook({ A1: "5", A2: "7", B1: "=A1*2", B2: "=SUM($A$1:A2)", B3: "=SUM(A1:A3)", B4: '=A1&"A1"', B5: "=Other!A1", B6: "=test!A1" });
  wb.defineNamedRange("nums", "A1:A2");
  wb.conditionalFormats.add({ range: "A1:A2", type: "greater", value: "1", style: { fill: "#f00" } });
  wb.extras.apply("C1", { validation: { kind: "range", range: "A1:A2", strict: false } });
  assert.equal(moveCells(wb, "A1:A2", 3, 3), "D4:D5");
  assert.equal(wb.getInput("A1"), "");
  assert.equal(wb.getInput("B1"), "=D4*2");
  assert.equal(wb.getInput("B2"), "=SUM($D$4:D5)");
  assert.equal(wb.getInput("B3"), "=SUM(A1:A3)", "only part of the range moved, so it stays");
  assert.equal(wb.getInput("B4"), '=D4&"A1"');
  assert.equal(wb.getInput("B5"), "=Other!A1");
  assert.equal(wb.getInput("B6"), "=test!D4");
  assert.equal(wb.namedRanges.get("nums")!.refersTo, "D4:D5");
  assert.equal(wb.conditionalFormats.rules[0].range, "D4:D5");
  assert.deepEqual(wb.extras.get(0, 2)!.validation, { kind: "range", range: "D4:D5", strict: false });
});

test("moving onto itself by one row, and copying by drag", () => {
  const wb = makeBook({ A1: "1", A2: "=A1+1" });
  moveCells(wb, "A1:A2", 1, 0);
  assert.deepEqual(wb.inputs(), { A2: "1", A3: "=A2+1" });
  moveCells(wb, "A2:A3", 1, 1, true);
  assert.equal(wb.getInput("B3"), "=B2+1");
  assert.equal(wb.getInput("A3"), "=A2+1");
});

test("a paste grows the grid only when asked, and up to the limit; one undo puts it back", () => {
  const wb = makeBook({ A1: "1", A2: "2", A3: "3" }, 3, 1);
  const h = new EditHistory(wb);
  assert.throws(() => pasteCells(wb, copyCells(wb, "A1:A3"), "A3"), /past the edge/);
  h.record("Paste", () => pasteCells(wb, copyCells(wb, "A1:A3"), "A3", { grow: true }));
  assert.equal(wb.rows, 5);
  assert.equal(wb.getInput("A5"), "3");
  h.undo();
  assert.equal(wb.rows, 3);
  const big = { cells: Array(60).fill(["x"]), extras: [], fromRow: 0, fromCol: 0, cut: false };
  assert.throws(() => pasteCells(wb, big, "A1", { grow: true }), /60x1 grid, and the biggest is 50x26/);
});

test("a cut pasted into another workspace leaves that workspace's own cells alone", () => {
  const a = makeBook({ A1: "from a" }), b = new Workbook("b", 5, 5);
  b.setCell("A1", "keep me");
  pasteCells(b, copyCells(a, "A1", true), "B2");
  assert.deepEqual(b.inputs(), { A1: "keep me", B2: "from a" });
});

test("copying spilled cells without their formula copies the values", () => {
  const wb = makeBook({ A1: "=SEQUENCE(3)*1.5" });
  pasteCells(wb, copyCells(wb, "A2:A3"), "C1");
  assert.equal(wb.getInput("C1"), "3");
  assert.equal(wb.getInput("C2"), "4.5");
  pasteCells(wb, copyCells(wb, "A1:A3"), "D1");
  assert.equal(wb.getInput("D2"), "", "the formula came too, so it spills by itself");
  assert.equal(wb.getDisplay("D3"), "4.5");
});

test("fill empty cells: down, right, both, and never over anything", () => {
  const wb = makeBook({ A1: "1", A2: "2", B1: "=A1*2" });
  assert.equal(fillEmptyCells(wb, "A1:B4"), true);
  assert.equal(wb.getInput("A4"), "4");
  assert.equal(wb.getInput("B4"), "=A4*2");
  assert.equal(fillEmptyCells(wb, "A1:B4"), false);

  const right = makeBook({ A1: "Jan" });
  fillEmptyCells(right, "A1:C1");
  assert.equal(right.getInput("C1"), "Mar");

  const gap = makeBook({ A1: "1", A4: "end", C1: "=SEQUENCE(2)" });
  assert.equal(fillEmptyCells(gap, "A1:A5"), false);
  assert.equal(fillEmptyCells(gap, "C1:C5"), false);
  assert.equal(fillEmptyCells(gap, "E1:F5"), false);
});

test("Ctrl+D, Ctrl+R and Ctrl+Enter fills", () => {
  const wb = makeBook({ A1: "1", B1: "=A1+1", A2: "old" });
  fillFromFirst(wb, "A1:B3", "down");
  assert.deepEqual(wb.inputs(), { A1: "1", B1: "=A1+1", A2: "1", B2: "=A2+1", A3: "1", B3: "=A3+1" });
  fillFromFirst(wb, "C1:C3", "right"); // one column: from the column before it
  assert.equal(wb.getInput("C3"), "=B3+1");
  assert.throws(() => fillFromFirst(wb, "A1:C1", "down"), /no row above/);
  fillWithText(wb, "D1:E2", "=A1", 0, 3);
  assert.equal(wb.getInput("E2"), "=B2");
});
