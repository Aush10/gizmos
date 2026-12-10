// Saves workspaces in the browser's local storage (the web version). The desktop app swaps in real files.

import type { StorageAdapter } from "../engine.ts";

const PREFIX = "gizmo:file:";

export class BrowserStorage implements StorageAdapter {
  store: Storage;
  constructor(store: Storage = localStorage) {
    this.store = store;
  }
  async list(): Promise<string[]> {
    const out: string[] = [];
    for (let i = 0; i < this.store.length; i++) {
      const k = this.store.key(i);
      if (k?.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
    }
    return out;
  }
  async read(file: string): Promise<string | null> {
    return this.store.getItem(PREFIX + file);
  }
  async write(file: string, text: string): Promise<void> {
    this.store.setItem(PREFIX + file, text);
  }
  async remove(file: string): Promise<void> {
    this.store.removeItem(PREFIX + file);
  }
}
