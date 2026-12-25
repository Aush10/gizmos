import { test } from "node:test";
import assert from "node:assert/strict";
import { matchChoice } from "../src/values/matchChoice.ts";
import { readTick } from "../src/values/readTick.ts";
import { splitPaste } from "../src/values/splitPaste.ts";
import { toDateText } from "../src/values/toDateText.ts";
import { toNumberText } from "../src/values/toNumberText.ts";

test("numbers lose their money signs and commas", () => {
  assert.equal(toNumberText("$1,234.50"), "1234.50");
  assert.equal(toNumberText("-$1,234,567"), "-1234567");
  assert.equal(toNumberText("0.5"), "0.5");
  for (const bad of ["abc", "", "20%", "1,2"]) assert.throws(() => toNumberText(bad), /isn't a number/, bad);
});

test("dates become the form date fields need", () => {
  assert.equal(toDateText("12/9/2026"), "2026-12-09");
  assert.equal(toDateText("2026-12-09"), "2026-12-09");
  assert.throws(() => toDateText("soon"), /isn't a date/);
});

test("ticks", () => {
  assert.equal(readTick("TRUE"), true);
  assert.equal(readTick("no"), false);
  assert.throws(() => readTick("maybe"));
});

test("choices match the shown words before the hidden value", () => {
  const choices = [{ label: "One", value: "2" }, { label: "2", value: "x" }];
  assert.equal(matchChoice(choices, "2"), 1);
  assert.equal(matchChoice(choices, " one "), 0);
  assert.equal(matchChoice(choices, "three"), -1);
});

test("pasted cells: one column or one row", () => {
  assert.deepEqual(splitPaste("a\r\nb\r\n"), ["a", "b"]);
  assert.deepEqual(splitPaste("a\t\tc"), ["a", "", "c"]);
  assert.throws(() => splitPaste("a\tb\nc\td"), /one column or one row/);
});
