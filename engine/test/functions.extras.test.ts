import { test } from "node:test";
import assert from "node:assert/strict";
import { calc } from "./helpers/calc.ts";

test("XOR, NOR, XNOR", () => {
  assert.equal(calc("=XOR(TRUE, FALSE)"), "TRUE");
  assert.equal(calc("=XOR(TRUE, TRUE)"), "FALSE");
  assert.equal(calc("=NOR(FALSE, FALSE)"), "TRUE");
  assert.equal(calc("=XNOR(TRUE, TRUE)"), "TRUE");
});

test("TO_TEXT and HYPERLINK", () => {
  assert.equal(calc("=LEN(TO_TEXT(12.5))"), "4");
  assert.equal(calc('=HYPERLINK("https://example.com", "site")'), "site");
  assert.equal(calc('=HYPERLINK("https://example.com")'), "https://example.com");
});
