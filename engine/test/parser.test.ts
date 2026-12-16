import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFormula } from "../src/parser/parseFormula.ts";
import { ParseError } from "../src/parser/parseError.ts";
import { calc } from "./helpers/calc.ts";

test("operator precedence matches Sheets", () => {
  assert.equal(calc("=1+2*3"), "7");
  assert.equal(calc("=2^3^2"), "64"); // left to right, like Sheets
  assert.equal(calc("=-2^2"), "4"); // unary minus first, like Sheets
  assert.equal(calc("=50%*10"), "5");
  assert.equal(calc('="a"&1+1'), "a2");
  assert.equal(calc("=1+1=2"), "TRUE");
});

test("square brackets group like parentheses", () => {
  assert.equal(calc("=[1+2]*3"), "9");
  assert.equal(calc("=[(1+2)*[3+1]]/2"), "6");
  assert.equal(calc("=ROUND[2.567, 1]"), "2.6");
});

test("mismatched brackets give a clear error", () => {
  assert.throws(() => parseFormula("=(1+2]"), /closed with "\]"/);
  assert.throws(() => parseFormula("=[1+2"), ParseError);
});

test("strings with escaped quotes", () => {
  assert.equal(calc('="say ""hi"""'), 'say "hi"');
});

test("float noise is hidden", () => {
  assert.equal(calc("=0.1+0.2"), "0.3");
});

test("errors", () => {
  assert.equal(calc("=1/0"), "#DIV/0!");
  assert.equal(calc('="a"+1'), "#VALUE!");
  assert.equal(calc("=NOPE(1)"), "#NAME?");
  assert.equal(calc("=ROUND(1,2,3)"), "#N/A");
});
