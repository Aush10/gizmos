import { test } from "node:test";
import assert from "node:assert/strict";
import { makeBook } from "./helpers/calc.ts";
import { shiftFormula, fillSeries, autofill, copyCells, pasteCells, EditHistory } from "../src/index.ts";

test("shiftFormula moves relative refs and keeps $ refs", () => {
  assert.equal(shiftFormula("=A1+$B$1", 1, 0), "=A2+$B$1");
  assert.equal(shiftFormula("=SUM(A1:B2) * $A1 + A$1", 2, 1), "=SUM(B3:C4) * $A3 + B$1");
  assert.equal(shiftFormula('=A1&"A1"', 1, 1), '=B2&"A1"');
  assert.equal(shiftFormula("=Budget!A1", 1, 0), "=Budget!A2");
  assert.equal(shiftFormula("=A1", -1, 0), "=#REF!");
  assert.equal(shiftFormula("=SUM(A1:A3)", 0, 0), "=SUM(A1:A3)");
  assert.equal(shiftFormula("plain text", 3, 3), "plain text");
  assert.equal(shiftFormula("=LET(x, A1, x*2)", 1, 0), "=LET(x, A2, x*2)");
});

test("fillSeries: numbers, dates, numbered text, formulas, patterns", () => {
  const down = { dRows: 1, dCols: 0 };
  assert.deepEqual(fillSeries(["1", "3"], 3, down), ["5", "7", "9"]);
  assert.deepEqual(fillSeries(["7"], 2, down), ["8", "9"]);
  assert.deepEqual(fillSeries(["0.1", "0.2"], 2, down), ["0.3", "0.4"]);
  assert.deepEqual(fillSeries(["2026-12-30"], 3, down), ["2026-12-31", "2027-01-01", "2027-01-02"]);
  assert.deepEqual(fillSeries(["1/1/2026", "1/8/2026"], 1, down), ["1/15/2026"]);
  assert.deepEqual(fillSeries(["Item 9"], 2, down), ["Item 10", "Item 11"]);
  assert.deepEqual(fillSeries(["Q01"], 1, down), ["Q02"]);
  assert.deepEqual(fillSeries(["=A1*2"], 2, down), ["=A2*2", "=A3*2"]);
  assert.deepEqual(fillSeries(["a", "b"], 3, down), ["a", "b", "a"]);
  assert.deepEqual(fillSeries(["1", "2", "4"], 2, down), ["1", "2"]);
});

test("autofill down, right and up in a workbook", () => {
  const wb = makeBook({ A1: "1", A2: "2", B1: "=A1*10" });
  autofill(wb, "A1:A2", "A1:A5");
  assert.deepEqual(["A3", "A4", "A5"].map((a) => wb.getDisplay(a)), ["3", "4", "5"]);
  autofill(wb, "B1", "B1:B5");
  assert.equal(wb.getInput("B5"), "=A5*10");
  assert.equal(wb.getDisplay("B5"), "50");
  autofill(wb, "A1", "A1:D1");
  assert.equal(wb.getInput("D1"), "4");
  const up = makeBook({ C5: "=C6+1" });
  autofill(up, "C5", "C3:C5");
  assert.equal(up.getInput("C3"), "=C4+1");
  assert.throws(() => autofill(wb, "A1", "B2:B3"));
});

test("copy/paste shifts refs; cut/paste moves as is; paste repeats to fill", () => {
  const wb = makeBook({ A1: "5", B1: "=A1+1" });
  pasteCells(wb, copyCells(wb, "B1"), "B2");
  assert.equal(wb.getInput("B2"), "=A2+1");
  pasteCells(wb, copyCells(wb, "A1:B1"), "D1:G2");
  assert.equal(wb.getInput("G2"), "=F2+1");
  pasteCells(wb, copyCells(wb, "B1", true), "C3");
  assert.equal(wb.getInput("C3"), "=A1+1");
  assert.equal(wb.getInput("B1"), "");
  assert.throws(() => pasteCells(wb, copyCells(wb, "A1:B1"), "J1"));
});

test("undo and redo", () => {
  const wb = makeBook({ A1: "1" });
  const h = new EditHistory(wb);
  h.record("Edit A1", () => wb.setCell("A1", "2"));
  h.record("Fill", () => autofill(wb, "A1", "A1:A3"));
  h.record("Name", () => wb.defineNamedRange("total", "SUM(A1:A3)"));
  h.record("Nothing", () => wb.setCell("A1", "2"));
  assert.equal(h.nextUndo, "Name");
  assert.equal(wb.evaluateFormula("=total"), 9);
  assert.equal(h.undo(), "Name");
  assert.equal(h.undo(), "Fill");
  assert.equal(wb.getInput("A3"), "");
  assert.equal(h.redo(), "Fill");
  assert.equal(wb.getDisplay("A3"), "4");
  h.undo(); h.undo();
  assert.equal(wb.getInput("A1"), "1");
  assert.equal(h.canUndo, false);
  h.record("Edit B1", () => wb.setCell("B1", "x"));
  assert.equal(h.canRedo, false);
  assert.throws(() => h.record("Bad resize", () => { wb.setCell("C1", "y"); wb.resize(1, 1); }));
  assert.equal(wb.getInput("C1"), "");
});

test("autofill continues month and day names", () => {
  const down = { dRows: 1, dCols: 0 };
  assert.deepEqual(fillSeries(["Jan"], 3, down), ["Feb", "Mar", "Apr"]);
  assert.deepEqual(fillSeries(["NOVEMBER"], 3, down), ["DECEMBER", "JANUARY", "FEBRUARY"]);
  assert.deepEqual(fillSeries(["mon", "wed"], 3, down), ["fri", "sun", "tue"]);
  assert.deepEqual(fillSeries(["Monday", "Jan"], 2, down), ["Monday", "Jan"]);
});
