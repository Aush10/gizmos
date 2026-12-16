import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

test("VSTACK and HSTACK", () => {
  assert.deepEqual(calcGrid("=VSTACK({1,2}, {3,4})"), [["1", "2"], ["3", "4"]]);
  assert.deepEqual(calcGrid("=HSTACK({1;2}, {3;4})"), [["1", "3"], ["2", "4"]]);
  assert.deepEqual(calcGrid("=VSTACK({1,2}, 3)"), [["1", "2"], ["3", "#N/A"]]);
});

test("UNIQUE", () => {
  assert.deepEqual(calcGrid("=UNIQUE({1;2;1;3;2})"), [["1"], ["2"], ["3"]]);
  assert.deepEqual(calcGrid("=UNIQUE({1;2;1;3;2}, FALSE, TRUE)"), [["3"]]);
  assert.deepEqual(calcGrid("=UNIQUE({1,1,2}, TRUE)"), [["1", "2"]]);
});

const fruit = {
  A1: "apple", B1: "3", A2: "banana", B2: "5", A3: "apple", B3: "7", A4: "cherry", B4: "1",
};

test("COUNTIF family", () => {
  assert.equal(calc('=COUNTIF(A1:A4, "apple")', fruit), "2");
  assert.equal(calc('=COUNTIF(B1:B4, ">2")', fruit), "3");
  assert.equal(calc('=COUNTIF(A1:A4, "<>apple")', fruit), "2");
  assert.equal(calc('=COUNTIF(A1:A4, "*an*")', fruit), "1");
  assert.equal(calc('=COUNTIFS(A1:A4, "apple", B1:B4, ">5")', fruit), "1");
  assert.equal(calc("=COUNTBLANK(A1:A6)", fruit), "2");
});

test("SUMIF and AVERAGEIF families", () => {
  assert.equal(calc('=SUMIF(A1:A4, "apple", B1:B4)', fruit), "10");
  assert.equal(calc('=SUMIF(B1:B4, "<5")', fruit), "4");
  assert.equal(calc('=SUMIFS(B1:B4, A1:A4, "apple", B1:B4, "<5")', fruit), "3");
  assert.equal(calc('=AVERAGEIF(A1:A4, "apple", B1:B4)', fruit), "5");
  assert.equal(calc('=AVERAGEIFS(B1:B4, A1:A4, "kiwi")', fruit), "#DIV/0!");
});
