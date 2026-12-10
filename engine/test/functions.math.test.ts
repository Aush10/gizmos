import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

const cells = { A1: "1", A2: "2", A3: "text", A4: "4" };

test("aggregates skip text inside ranges", () => {
  assert.equal(calc("=SUM(A1:A4)", cells), "7");
  assert.equal(calc("=AVERAGE(A1:A4)", cells), "2.33333333333333");
  assert.equal(calc("=COUNT(A1:A4)", cells), "3");
  assert.equal(calc("=COUNTA(A1:A5)", cells), "4");
  assert.equal(calc("=MAX(A1:A4, 10)", cells), "10");
});

test("rounding", () => {
  assert.equal(calc("=ROUND(2.675, 2)"), "2.68");
  assert.equal(calc("=ROUND(1234, -2)"), "1200");
  assert.equal(calc("=ROUNDUP(1.21, 1)"), "1.3");
  assert.equal(calc("=ROUNDUP(-1.21, 1)"), "-1.3");
  assert.equal(calc("=ROUNDDOWN(1.29, 1)"), "1.2");
  assert.equal(calc("=INT(-1.5)"), "-2");
});

test("arithmetic helpers", () => {
  assert.equal(calc("=SQRT(16)"), "4");
  assert.equal(calc("=SQRT(-1)"), "#NUM!");
  assert.equal(calc("=MOD(-3, 5)"), "2");
  assert.equal(calc("=POWER(2, 10)"), "1024");
});

test("scalar functions repeat over ranges", () => {
  assert.deepEqual(calcGrid("=ROUND({1.26; 2.71}, 1)"), [["1.3"], ["2.7"]]);
});

test("random functions stay in range", () => {
  for (let i = 0; i < 20; i++) {
    const n = Number(calc(`=RANDBETWEEN(3, 7)+${i}*0`));
    assert.ok(n >= 3 && n <= 7);
  }
  const r = Number(calc("=RAND()"));
  assert.ok(r >= 0 && r < 1);
});
