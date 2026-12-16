import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

test("slicing", () => {
  assert.equal(calc('=LEN("hello")'), "5");
  assert.equal(calc('=LEFT("hello", 2)'), "he");
  assert.equal(calc('=LEFT("hello")'), "h");
  assert.equal(calc('=RIGHT("hello", 3)'), "llo");
  assert.equal(calc('=MID("hello", 2, 3)'), "ell");
});

test("find vs search", () => {
  assert.equal(calc('=FIND("l", "hello")'), "3");
  assert.equal(calc('=FIND("L", "hello")'), "#VALUE!");
  assert.equal(calc('=SEARCH("L", "hello")'), "3");
});

test("joining with & and functions", () => {
  assert.equal(calc('=A1&" "&B1', { A1: "Ada", B1: "Lovelace" }), "Ada Lovelace");
  assert.equal(calc('=TEXTJOIN(", ", TRUE, A1:C1)', { A1: "a", C1: "c" }), "a, c");
  assert.equal(calc('=SUBSTITUTE("a-b-c", "-", "+")'), "a+b+c");
});

test("regex", () => {
  assert.equal(calc('=REGEXMATCH("order 123", "\\d+")'), "TRUE");
  assert.equal(calc('=REGEXEXTRACT("order 123", "\\d+")'), "123");
  assert.deepEqual(calcGrid('=REGEXEXTRACT("2026-12-09", "(\\d+)-(\\d+)-(\\d+)")'), [["2026", "12", "09"]]);
  assert.equal(calc('=REGEXREPLACE("a1b2", "\\d", "#")'), "a#b#");
  assert.equal(calc('=REGEXMATCH("x", "(")'), "#VALUE!");
});
