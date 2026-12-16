import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

const table = {
  A1: "apple", B1: "1.5", C1: "red",
  A2: "banana", B2: "0.25", C2: "yellow",
  A3: "cherry", B3: "3", C3: "red",
};

test("VLOOKUP exact and sorted", () => {
  assert.equal(calc('=VLOOKUP("banana", A1:C3, 3, FALSE)', table), "yellow");
  assert.equal(calc('=VLOOKUP("BANANA", A1:C3, 2, FALSE)', table), "0.25");
  assert.equal(calc('=VLOOKUP("b*", A1:C3, 2, FALSE)', table), "0.25");
  assert.equal(calc('=VLOOKUP("kiwi", A1:C3, 2, FALSE)', table), "#N/A");
  assert.equal(calc('=VLOOKUP("blueberry", A1:C3, 2)', table), "0.25"); // sorted: closest at or below
  assert.equal(calc('=VLOOKUP("apple", A1:C3, 4, FALSE)', table), "#REF!");
});

test("HLOOKUP", () => {
  assert.equal(calc('=HLOOKUP("b", A1:C2, 2, FALSE)', { A1: "a", B1: "b", C1: "c", A2: "1", B2: "2", C2: "3" }), "2");
});

test("XLOOKUP", () => {
  assert.equal(calc('=XLOOKUP("cherry", A1:A3, B1:B3)', table), "3");
  assert.equal(calc('=XLOOKUP("kiwi", A1:A3, B1:B3, "none")', table), "none");
  assert.equal(calc('=XLOOKUP("red", C1:C3, A1:A3, , 0, -1)', table), "cherry");
  assert.deepEqual(calcGrid('=XLOOKUP("banana", A1:A3, B1:C3)', table), [["0.25", "yellow"]]);
  assert.equal(calc("=XLOOKUP(2, B1:B3, A1:A3, , 1)", table), "cherry");
  assert.equal(calc("=XLOOKUP(2, B1:B3, A1:A3, , -1)", table), "apple");
});

test("LOOKUP (flat lookup)", () => {
  const grades = { A1: "0", B1: "F", A2: "60", B2: "D", A3: "70", B3: "C", A4: "80", B4: "B", A5: "90", B5: "A" };
  assert.equal(calc("=LOOKUP(85, A1:A5, B1:B5)", grades), "B");
  assert.equal(calc("=LOOKUP(85, A1:B5)", grades), "B");
});

test("INDEX and MATCH", () => {
  assert.equal(calc("=INDEX(A1:C3, 2, 3)", table), "yellow");
  assert.equal(calc('=INDEX(A1:C3, MATCH("cherry", A1:A3, 0), 2)', table), "3");
  assert.deepEqual(calcGrid("=INDEX(A1:C3, 0, 2)", table), [["1.5"], ["0.25"], ["3"]]);
  assert.equal(calc("=INDEX(A1:C1, 2)", table), "1.5");
  assert.equal(calc("=INDEX(A1:C3, 9, 1)", table), "#REF!");
});
