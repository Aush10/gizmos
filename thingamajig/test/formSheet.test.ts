import { test } from "node:test";
import assert from "node:assert/strict";
import { FormSheet, type FormRow } from "../src/sheet/formSheet.ts";
import { readReference } from "../src/sheet/readReference.ts";
import type { SharedCells } from "../src/gizmo/cellsTypes.ts";

const gizmo: SharedCells = {
  app: "gizmo",
  active: "Budget",
  workspaces: [
    { name: "Budget", cells: { A1: { text: "$1,200.50", value: 1200.5 }, A2: { text: "#REF!", error: true }, A3: { text: "=1+1" } } },
    { name: "My Trip", cells: { B1: { text: "Paris" }, B2: { text: "Rome" } } },
  ],
};

/** Each entry goes in column C; column D holds what's given in `now`. */
function results(entries: string[], shared: SharedCells | null = null, now: string[] = []): string[] {
  const rows: FormRow[] = entries.map((entry, i) => ({ selector: `#f${i + 1}`, purpose: `Field ${i + 1}`, entry, current: now[i] ?? "" }));
  const sheet = new FormSheet(rows, shared);
  return entries.map((_, i) => {
    const r = sheet.resolve(i);
    return r.kind === "value" ? r.value : r.kind === "problem" ? `! ${r.text}` : "";
  });
}

test("references: plain, other sheet, quoted, with $", () => {
  assert.deepEqual(readReference("=$c$12"), { workspace: null, address: "C12" });
  assert.deepEqual(readReference("='My Trip'!B2"), { workspace: "My Trip", address: "B2" });
  for (const no of ["A1", "=A1+1", "=A0", "=SUM(A1:A2)", "="]) assert.equal(readReference(no), null, no);
});

test("without Gizmo: typed text, maths, functions and other rows all work", () => {
  assert.deepEqual(results(["hello", "", "'=A1", " 007 "]), ["hello", "", "=A1", " 007 "]);
  assert.deepEqual(results(["=12*3", "=[C1+4]/2", '=UPPER("ab")&C2', "=SUM(C1:C2)"]), ["36", "20", "AB20", "56"]);
  assert.deepEqual(results(["=D1*2", "=D2", "=D3+1"], null, ["$1,250.00", "007", "x"]).slice(0, 2), ["2500", "007"]);
  assert.deepEqual(results(["007", "=C1", "=C2", '=C1&"x"', "=C1+1"]), ["007", "007", "007", "007x", "8"]);
  assert.match(results(["=TODAY()"])[0], /^\d{1,2}\/\d{1,2}\/\d{4}$/);
});

test("a list fills the blank rows below it, and nothing else", () => {
  assert.deepEqual(results(["=SEQUENCE(3)", "", "", ""]), ["1", "2", "3", ""]);
  assert.match(results(["=SEQUENCE(3)", "", "mine"])[0], /^! /);
});

test("text from the web page is never run as a formula", () => {
  assert.deepEqual(results(["=D1", "=D1&\"\""], null, ["=1+1"]), ["=1+1", "=1+1"]);
});

test("forms longer than 50 fields still work", () => {
  const long = Array.from({ length: 120 }, (_, i) => (i === 119 ? "=C1*2" : i === 0 ? "21" : ""));
  assert.equal(results(long)[119], "42");
});

test("mistakes say what's wrong and are never sent", () => {
  const [loop, bad, zero, blank, path, gone] = results(["=C1", "=1+", "=1/0", "=C9", "=A1", "=Budget!A1*2"]);
  for (const r of [loop, bad, zero, blank, path, gone]) assert.match(r, /^! ./);
  assert.equal(loop, "! This formula loops back to itself.");
  assert.match(path, /type =Gizmo!A1/);
  assert.match(gone, /open Gizmo and click/);
});

test("with Gizmo: cells copy as shown, and maths uses the number behind them", () => {
  assert.deepEqual(results(["=Gizmo!A1", "=Budget!A1*2", "='my trip'!b1", "=Gizmo!A3", "=Budget!A3&\"\""], gizmo), ["$1,200.50", "2401", "Paris", "=1+1", "=1+1"]);
  assert.deepEqual(results(["='My Trip'!B1:B2", ""], gizmo), ["Paris", "Rome"]);
  for (const r of results(["=Gizmo!A2", "=Budget!A2+1", "=Budget!C9", "=Nope!A1", "=Nope!A1+1"], gizmo)) assert.match(r, /^! /);
});

test("older Gizmo that sends only text: amounts still add up", () => {
  const old: SharedCells = { app: "gizmo", active: "S", workspaces: [{ name: "S", cells: { A1: { text: "$1,200.50" }, A2: { text: "10" } } }] };
  assert.deepEqual(results(["=SUM(S!A1:A2)"], old), ["1210.5"]);
});
