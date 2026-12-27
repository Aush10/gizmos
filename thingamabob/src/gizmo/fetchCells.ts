// Asks the Gizmo desktop app on this computer for its cells. Returns null when it isn't running or isn't sharing.

import type { SharedCells } from "./cellsTypes.ts";

/** Gizmo uses the first of these that's free (see desktop/src-tauri/src/share.rs). */
const PORTS = [47615, 47616, 47617];

export async function fetchCells(): Promise<SharedCells | null> {
  const answers = await Promise.all(PORTS.map(askPort));
  return answers.find((a) => a !== null) ?? null;
}

async function askPort(port: number): Promise<SharedCells | null> {
  try {
    const reply = await fetch(`http://127.0.0.1:${port}/cells`, {
      // The header keeps the extension's first name, because copies of Gizmo already installed ask for it.
      headers: { "X-Thingamajig": "1" }, cache: "no-store", signal: AbortSignal.timeout(1000),
    });
    const data = reply.ok ? await reply.json() : null;
    return data?.app === "gizmo" && Array.isArray(data.workspaces) ? data : null;
  } catch {
    return null;
  }
}
