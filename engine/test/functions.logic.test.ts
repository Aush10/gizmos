import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, calcGrid } from "./helpers/calc.ts";

test("IF only evaluates the branch it needs", () => {
  assert.equal(calc("=IF(TRUE, 1, 1/0)"), "1");
  assert.equal(calc("=IF(1>2, \"yes\")"), "FALSE");
  assert.deepEqual(calcGrid('=IF(SEQUENCE(3)>1, "big", "small")'), [["small"], ["big"], ["big"]]);
});

test("IFS, AND, OR, NOT", () => {
  assert.equal(calc('=IFS(A1>10, "high", A1>5, "mid", TRUE, "low")', { A1: "7" }), "mid");
  assert.equal(calc("=AND(TRUE, 1, A1:A2)", { A1: "TRUE" }), "TRUE");
  assert.equal(calc("=OR(FALSE, 0)"), "FALSE");
  assert.equal(calc("=NOT(0)"), "TRUE");
});

test("IFERROR, IFNA, IS checks", () => {
  assert.equal(calc('=IFERROR(1/0, "oops")'), "oops");
  assert.equal(calc("=IFNA(1/0, 0)"), "#DIV/0!");
  assert.equal(calc("=ISERROR(1/0)"), "TRUE");
  assert.equal(calc("=ISBLANK(A1)"), "TRUE");
  assert.equal(calc('=ISTEXT("a")'), "TRUE");
});
