import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

test("LAMBDA called directly", () => {
  assert.equal(calc("=LAMBDA(x, y, x*y)(3, 4)"), "12");
  assert.equal(calc("=LAMBDA(x, x*2)(1, 2)"), "#N/A");
});

test("LET", () => {
  assert.equal(calc("=LET(a, 2, b, a*3, a+b)"), "8");
  assert.equal(calc("=LET(sq, LAMBDA(n, n*n), sq(5))"), "25");
});

test("MAP, MAKEARRAY", () => {
  assert.deepEqual(calcGrid("=MAP(SEQUENCE(3), LAMBDA(v, v*v))"), [["1"], ["4"], ["9"]]);
  assert.deepEqual(calcGrid("=MAP({1,2}, {10,20}, LAMBDA(a, b, a+b))"), [["11", "22"]]);
  assert.deepEqual(calcGrid("=MAKEARRAY(2, 2, LAMBDA(r, c, r*10+c))"), [["11", "12"], ["21", "22"]]);
});

test("REDUCE, SCAN, BYROW, BYCOL", () => {
  assert.equal(calc("=REDUCE(0, SEQUENCE(4), LAMBDA(acc, v, acc+v))"), "10");
  assert.deepEqual(calcGrid("=SCAN(0, SEQUENCE(4), LAMBDA(acc, v, acc+v))"), [["1"], ["3"], ["6"], ["10"]]);
  assert.deepEqual(calcGrid("=BYROW({1,2;3,4}, LAMBDA(r, SUM(r)))"), [["3"], ["7"]]);
  assert.deepEqual(calcGrid("=BYCOL({1,2;3,4}, LAMBDA(c, SUM(c)))"), [["4", "6"]]);
});

test("helpful errors when LAMBDA is misused", () => {
  assert.equal(calc("=MAP(SEQUENCE(2), 5)"), "#VALUE!");
  assert.equal(calc("=MAP(SEQUENCE(2), LAMBDA(a, b, a))"), "#N/A");
});
