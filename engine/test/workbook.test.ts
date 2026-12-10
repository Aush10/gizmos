import { test } from "node:test";
import assert from "node:assert/strict";
import { makeBook } from "./helpers/calc.ts";

test("cells update when inputs change", () => {
  const wb = makeBook({ A1: "2", B1: "=A1*10" });
  assert.equal(wb.getDisplay("B1"), "20");
  wb.setCell("A1", "3");
  assert.equal(wb.getDisplay("B1"), "30");
});

test("typed values are read like Sheets", () => {
  const wb = makeBook({ A1: "15%", A2: "true", A3: "'=not a formula", A4: " 42 " });
  assert.equal(wb.getValue("A1"), 0.15);
  assert.equal(wb.getValue("A2"), true);
  assert.equal(wb.getValue("A3"), "=not a formula");
  assert.equal(wb.getValue("A4"), 42);
});

test("bad formulas show #ERROR! with a reason", () => {
  const wb = makeBook({ A1: "=1+(2" });
  assert.equal(wb.getDisplay("A1"), "#ERROR!");
  assert.match(wb.explain("A1")!, /Missing "\)"/);
});

test("arrays spill and can be referenced", () => {
  const wb = makeBook({ A1: "=SEQUENCE(3)", B1: "=SUM(A1:A3)", B2: "=A2*100" });
  assert.equal(wb.getDisplay("A3"), "3");
  assert.equal(wb.getDisplay("B1"), "6");
  assert.equal(wb.getDisplay("B2"), "200");
  assert.equal(wb.grid()[1][0].spilled, true);
});

test("spill blocked by content", () => {
  const wb = makeBook({ A1: "=SEQUENCE(3)", A2: "x" });
  assert.equal(wb.getDisplay("A1"), "#REF!");
  assert.match(wb.explain("A1")!, /overwrite data in A2/);
});

test("spill past the grid edge", () => {
  const wb = makeBook({ A1: "=SEQUENCE(20)" }, 5, 5);
  assert.match(wb.explain("A1")!, /doesn't fit/);
});

test("circular references are caught", () => {
  const wb = makeBook({ A1: "=B1+1", B1: "=A1+1" });
  assert.equal(wb.getDisplay("A1"), "#REF!");
  assert.match(wb.explain("A1")!, /Circular/);
});

test("references outside the grid", () => {
  const wb = makeBook({ A1: "=Z50" }, 5, 5);
  assert.equal(wb.getDisplay("A1"), "#REF!");
});

test("resize keeps content safe", () => {
  const wb = makeBook({ E5: "1" }, 5, 5);
  assert.throws(() => wb.resize(3, 3), /E5/);
  wb.clearCell("E5");
  wb.resize(3, 3);
  assert.equal(wb.rows, 3);
});

test("named ranges", () => {
  const wb = makeBook({ A1: "10", A2: "20", B1: "=SUM(prices)*vat" });
  wb.defineNamedRange("prices", "A1:A2");
  wb.defineNamedRange("vat", "1.2");
  assert.equal(wb.getDisplay("B1"), "36");
  assert.throws(() => wb.defineNamedRange("A1", "B2"), /cell address/);
  assert.throws(() => wb.defineNamedRange("SUM", "B2"), /built-in/);
});

test("named functions, including recursion and use in MAP", () => {
  const wb = makeBook({ A1: "=MARKUP(100, 0.2)", A2: "=FACT(5)", A3: "=SUM(MAP(SEQUENCE(3), DOUBLE))" });
  wb.defineNamedFunction("MARKUP", ["price", "pct"], "price * [1 + pct]");
  wb.defineNamedFunction("FACT", ["n"], "IF(n<=1, 1, n*FACT(n-1))");
  wb.defineNamedFunction("DOUBLE", ["x"], "=x*2");
  assert.equal(wb.getDisplay("A1"), "120");
  assert.equal(wb.getDisplay("A2"), "120");
  assert.equal(wb.getDisplay("A3"), "12");
});

test("runaway recursion stops", () => {
  const wb = makeBook({ A1: "=LOOP(1)" });
  wb.defineNamedFunction("LOOP", ["n"], "LOOP(n+1)");
  assert.equal(wb.getDisplay("A1"), "#NUM!");
});

test("overlapping spills: the later formula shows #REF!", async () => {
  const { Workbook } = await import("../src/index.ts");
  const wb = new Workbook("t", 5, 5);
  wb.setCell("B1", "=SEQUENCE(3)");      // B1:B3
  wb.setCell("A2", "=SEQUENCE(1, 3)");   // A2:C2 would cross B2
  assert.equal(wb.getDisplay("B2"), "2");
  assert.equal(wb.getDisplay("A2"), "#REF!");
  assert.match(wb.explain("A2") ?? "", /overlap the result of B1/);
  assert.equal(wb.getDisplay("C2"), "");
});
