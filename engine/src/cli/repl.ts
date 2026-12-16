// A terminal version of Gizmo for trying the engine before the window UI exists.
// Run: npm run repl     Saves to ~/.gizmo (or the folder in GIZMO_DIR).

import { createInterface } from "node:readline";
import { homedir } from "node:os";
import { join } from "node:path";
import { Workbook } from "../workbook/workbook.ts";
import { WorkspaceStore } from "../storage/workspaceStore.ts";
import { FolderAdapter } from "../storage/folderAdapter.ts";
import { ParseError } from "../parser/parseError.ts";
import { runCommand } from "./runCommand.ts";
import { printGrid } from "./printGrid.ts";
import type { Session } from "./session.ts";

const dir = process.env.GIZMO_DIR ?? join(homedir(), ".gizmo");
const store = new WorkspaceStore(new FolderAdapter(dir));
const library = await store.loadLibrary();
const links = await store.openAll(library);
const start = links.list()[0] ?? new Workbook("Untitled", 5, 5, library);
links.add(start);
const session: Session = { wb: start, library, store, links };

console.log(`Gizmo engine. Saving to ${dir}. Type help for commands.\n`);
console.log(printGrid(session.wb));

const rl = createInterface({ input: process.stdin, output: process.stdout, prompt: "\n> " });
rl.prompt();
for await (const line of rl) {
  if (/^(quit|exit)$/i.test(line.trim())) break;
  try {
    const out = await runCommand(line, session);
    if (out) console.log(out);
  } catch (e) {
    console.log(e instanceof ParseError ? `Formula error at position ${e.pos + 1}: ${e.message}` : `Error: ${(e as Error).message}`);
  }
  rl.prompt();
}
rl.close();
