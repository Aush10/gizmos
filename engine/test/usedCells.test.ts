import { test } from "node:test";
import assert from "node:assert/strict";
import { Workbook, NamedFunctionTable, usedCells } from "../src/index.ts";

const list = (wb: Workbook, text: string) =>
  usedCells(wb, text).map((u) => `${u.via ? u.via + "→" : ""}${u.sheet ? u.sheet + "!" : ""}${u.address}`);

test("lists cells and ranges once each, without $ signs", () => {
  const wb = new Workbook("Main", 5, 5);
  assert.deepEqual(list(wb, "=A1+$A$1*SUM(b2:B1)"), ["A1", "B1:B2"]);
  assert.deepEqual(list(wb, "A1 is just text"), []);
  assert.deepEqual(list(wb, "=5+2"), []);
  assert.deepEqual(list(wb, '="A1"&A2'), ["A2"]);
});

test("follows names down to the real cells", () => {
  const lib = new NamedFunctionTable();
  lib.define("TAXED", ["price"], "price*(1+E1)");
  const wb = new Workbook("Main", 5, 5, lib);
  wb.defineNamedRange("prices", "A1:A5");
  wb.defineNamedRange("total", "SUM(prices)");
  wb.defineNamedRange("price", "D4");
  assert.deepEqual(list(wb, "=SUM(prices)"), ["prices→A1:A5"]);
  assert.deepEqual(list(wb, "=total+B1"), ["total→A1:A5", "B1"]);
  assert.deepEqual(list(wb, "=TAXED(C1)"), ["TAXED→E1", "C1"]);
});

test("LET and LAMBDA names hide named ranges", () => {
  const wb = new Workbook("Main", 5, 5);
  wb.defineNamedRange("x", "A1");
  wb.defineNamedRange("y", "B1");
  assert.deepEqual(list(wb, "=LET(x, y, x*2)"), ["y→B1"]);
  assert.deepEqual(list(wb, "=MAP(C1:C2, LAMBDA(x, x*2))"), ["C1:C2"]);
  assert.deepEqual(list(wb, "=x"), ["x→A1"]);
});

test("other workspaces and half-typed formulas", () => {
  const wb = new Workbook("Main", 5, 5);
  assert.deepEqual(list(wb, "='My Trip'!A1+Main!B2"), ["My Trip!A1", "B2"]);
  assert.deepEqual(list(wb, "=SUM(A1:A3, "), ["A1:A3"]);
  assert.deepEqual(list(wb, '=IF(A1>2, "ye'), ["A1"]);
});
