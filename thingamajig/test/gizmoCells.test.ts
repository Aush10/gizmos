import { test } from "node:test";
import assert from "node:assert/strict";
import { readReference } from "../src/gizmo/readReference.ts";
import { resolveValue } from "../src/gizmo/resolveValue.ts";
import type { SharedCells } from "../src/gizmo/cellsTypes.ts";

const cells: SharedCells = {
  app: "gizmo",
  active: "Budget",
  workspaces: [
    { name: "Budget", cells: { A1: { text: "$1,200.50" }, A2: { text: "#REF!", error: true } } },
    { name: "My Trip", cells: { B2: { text: "Paris" } } },
  ],
};

test("references: plain, other workspace, quoted, with $", () => {
  assert.deepEqual(readReference("=a1"), { workspace: null, address: "A1" });
  assert.deepEqual(readReference("=$B$12"), { workspace: null, address: "B12" });
  assert.deepEqual(readReference("=Budget!B2"), { workspace: "Budget", address: "B2" });
  assert.deepEqual(readReference("='My Trip'!B2"), { workspace: "My Trip", address: "B2" });
  for (const bad of ["A1", "=A1+1", "=A0", "=SUM(A1:A2)", "="]) assert.equal(readReference(bad), null, bad);
});

test("column 3: typed text goes as typed, cells are looked up", () => {
  assert.deepEqual(resolveValue("", cells), { kind: "blank" });
  assert.deepEqual(resolveValue("hello", null), { kind: "value", value: "hello", fromGizmo: false });
  assert.deepEqual(resolveValue("'=A1", cells), { kind: "value", value: "=A1", fromGizmo: false });
  assert.deepEqual(resolveValue("=A1", cells), { kind: "value", value: "$1,200.50", fromGizmo: true });
  assert.deepEqual(resolveValue("='my trip'!b2", cells), { kind: "value", value: "Paris", fromGizmo: true });
});

test("column 3: errors, empty cells and a missing Gizmo are never sent", () => {
  for (const [entry, from] of [["=A2", cells], ["=C9", cells], ["=Nope!A1", cells], ["=A1+1", cells], ["=A1", null]] as const) {
    assert.equal(resolveValue(entry, from).kind, "problem", entry);
  }
});
