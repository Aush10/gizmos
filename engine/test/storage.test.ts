import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Workbook, WorkspaceStore, MemoryAdapter, NamedFunctionTable } from "../src/index.ts";
import { FolderAdapter } from "../src/node.ts";

function sample(): Workbook {
  const wb = new Workbook("Budget", 4, 3);
  wb.setCell("A1", "100");
  wb.setCell("B1", "=TAXED(A1)");
  wb.defineNamedFunction("TAXED", ["x"], "x*rate", "Adds tax");
  wb.defineNamedRange("rate", "1.1");
  return wb;
}

test("save, list, open and delete workspaces", async () => {
  const store = new WorkspaceStore(new MemoryAdapter());
  await store.save(sample());
  const other = new Workbook("Groceries");
  await store.save(other);
  assert.deepEqual(await store.list(), ["Budget", "Groceries"]);

  const wb = await store.open("Budget");
  assert.equal(wb.rows, 4);
  assert.equal(wb.cols, 3);
  assert.equal(wb.getDisplay("B1"), "110");
  assert.equal(wb.namedFunctions.get("taxed")?.description, "Adds tax");

  await store.delete("Groceries");
  assert.deepEqual(await store.list(), ["Budget"]);
});

test("shared library functions work in any workspace", async () => {
  const store = new WorkspaceStore(new MemoryAdapter());
  const lib = new NamedFunctionTable();
  lib.define("HALF", ["x"], "x/2");
  await store.saveLibrary(lib);

  const loaded = await store.loadLibrary();
  const wb = new Workbook("Any", 3, 3, loaded);
  wb.setCell("A1", "=HALF(9)");
  assert.equal(wb.getDisplay("A1"), "4.5");
});

test("folder storage writes real files", async () => {
  const dir = await mkdtemp(join(tmpdir(), "gizmo-"));
  const store = new WorkspaceStore(new FolderAdapter(dir));
  await store.save(sample());
  const wb = await store.open("Budget");
  assert.equal(wb.getDisplay("B1"), "110");
});

test("opening a missing workspace explains why", async () => {
  const store = new WorkspaceStore(new MemoryAdapter());
  await assert.rejects(store.open("Nope"), /No saved workspace/);
});
