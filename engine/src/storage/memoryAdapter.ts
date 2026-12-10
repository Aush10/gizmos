// Keeps files in memory. Used by tests.

import type { StorageAdapter } from "./storageAdapter.ts";

export class MemoryAdapter implements StorageAdapter {
  files = new Map<string, string>();
  async list() { return [...this.files.keys()]; }
  async read(file: string) { return this.files.get(file) ?? null; }
  async write(file: string, text: string) { this.files.set(file, text); }
  async remove(file: string) { this.files.delete(file); }
}
