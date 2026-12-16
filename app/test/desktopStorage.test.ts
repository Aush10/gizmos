import { test } from "node:test";
import assert from "node:assert/strict";
import { mockIPC, clearMocks } from "@tauri-apps/api/mocks";
import { DesktopStorage } from "../src/storage/desktopStorage.ts";
import { WorkspaceStore, Workbook } from "../src/engine.ts";

test("desktop storage talks to the Rust file commands", async () => {
  const files = new Map<string, string>();
  (globalThis as any).window = globalThis;
  mockIPC((cmd, args: any) => {
    if (cmd === "list_files") return [...files.keys()];
    if (cmd === "read_file") return files.get(args.name) ?? null;
    if (cmd === "write_file") { files.set(args.name, args.text); return null; }
    if (cmd === "remove_file") { files.delete(args.name); return null; }
  });
  try {
    const store = new WorkspaceStore(new DesktopStorage());
    const wb = new Workbook("Desk", 3, 3);
    wb.setCell("A1", "=1+1");
    await store.save(wb);
    assert.deepEqual(await store.list(), ["Desk"]);
    assert.equal((await store.open("Desk")).getDisplay("A1"), "2");
    await store.delete("Desk");
    assert.deepEqual(await store.list(), []);
  } finally {
    clearMocks();
  }
});
