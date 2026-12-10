import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

test("array literals join and stack", () => {
  assert.deepEqual(calcGrid("={1, 2; 3, 4}"), [["1", "2"], ["3", "4"]]);
  assert.deepEqual(calcGrid("={A1:A2, B1:B2}", { A1: "1", A2: "2", B1: "x", B2: "y" }), [["1", "x"], ["2", "y"]]);
  assert.deepEqual(calcGrid("={A1:B1; A2:B2}", { A1: "1", B1: "2", A2: "3", B2: "4" }), [["1", "2"], ["3", "4"]]);
  assert.equal(calc("={1, 2; 3}"), "#VALUE!");
});

test("SEQUENCE and RANDARRAY", () => {
  assert.deepEqual(calcGrid("=SEQUENCE(2, 3)"), [["1", "2", "3"], ["4", "5", "6"]]);
  assert.deepEqual(calcGrid("=SEQUENCE(3, 1, 10, -5)"), [["10"], ["5"], ["0"]]);
  assert.equal(calcGrid("=RANDARRAY(2, 2)").flat().length, 4);
});

test("operators work on whole arrays", () => {
  assert.deepEqual(calcGrid("=SEQUENCE(3)*10"), [["10"], ["20"], ["30"]]);
  assert.deepEqual(calcGrid("=ARRAYFORMULA(SEQUENCE(1,3)+{1,1,1})"), [["2", "3", "4"]]);
});

test("TRANSPOSE, FLATTEN, FILTER", () => {
  assert.deepEqual(calcGrid("=TRANSPOSE({1, 2, 3})"), [["1"], ["2"], ["3"]]);
  assert.deepEqual(calcGrid("=FLATTEN({1, 2; 3, 4})"), [["1"], ["2"], ["3"], ["4"]]);
  assert.deepEqual(calcGrid("=FILTER(SEQUENCE(5), MOD(SEQUENCE(5), 2)=0)"), [["2"], ["4"]]);
});
