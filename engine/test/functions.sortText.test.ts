import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

test("SORT sorts rows by one or more columns", () => {
  assert.deepEqual(calcGrid("=SORT({3;1;2})"), [["1"], ["2"], ["3"]]);
  assert.deepEqual(calcGrid("=SORT({3;1;2}, 1, FALSE)"), [["3"], ["2"], ["1"]]);
  assert.deepEqual(calcGrid('=SORT({"b",2;"a",2;"c",1}, 2, TRUE, 1, FALSE)'), [["c", "1"], ["b", "2"], ["a", "2"]]);
  assert.deepEqual(calcGrid("=SORT(A1:A3)", { A1: "pear", A3: "Apple" }), [["Apple"], ["pear"], [""]]);
  assert.equal(calc("=SORT({1;2}, 3)"), "#VALUE!");
});

test("TEXT number formats", () => {
  assert.equal(calc('=TEXT(3.14159, "0.00")'), "3.14");
  assert.equal(calc('=TEXT(1234567.891, "#,##0.00")'), "1,234,567.89");
  assert.equal(calc('=TEXT(0.256, "0.0%")'), "25.6%");
  assert.equal(calc('=TEXT(5, "000")'), "005");
  assert.equal(calc('=TEXT(-1234.5, "$#,##0.00")'), "-$1,234.50");
  assert.equal(calc('=TEXT(-5, "0;(0)")'), "(5)");
  assert.equal(calc('=TEXT(0, "0;-0;""zero""")'), "zero");
  assert.equal(calc('=TEXT(1.5, "#.##")'), "1.5");
  assert.equal(calc('=TEXT(5551234, "000-0000")'), "555-1234");
  assert.equal(calc('=TEXT(12345, "0.00E+00")'), "1.23E+04");
  assert.equal(calc('=TEXT(1500000, "0.0,,""M""")'), "1.5M");
  assert.equal(calc('=TEXT(42, "General")'), "42");
  assert.equal(calc('=TEXT("abc", "0.00")'), "abc");
  assert.equal(calc('=TEXT("x", """item ""@")'), "item x");
});

test("TEXT date and time formats", () => {
  assert.equal(calc('=TEXT(DATE(2026,12,9), "yyyy-mm-dd")'), "2026-12-09");
  assert.equal(calc('=TEXT(DATE(2026,12,9), "dddd, mmmm d")'), "Wednesday, December 9");
  assert.equal(calc('=TEXT(DATE(2026,1,5), "ddd d mmm yy")'), "Mon 5 Jan 26");
  assert.equal(calc('=TEXT(0.75, "h:mm AM/PM")'), "6:00 PM");
  assert.equal(calc('=TEXT(0.5 + 1/1440*7, "hh:mm:ss")'), "12:07:00");
});
