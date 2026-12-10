// Keeps files in a folder on disk (Node). The Tauri app will use its own file API instead.

import { mkdir, readdir, readFile, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import type { StorageAdapter } from "./storageAdapter.ts";

export class FolderAdapter implements StorageAdapter {
  dir: string;
  constructor(dir: string) {
    this.dir = dir;
  }
  async list() {
    await mkdir(this.dir, { recursive: true });
    return readdir(this.dir);
  }
  async read(file: string) {
    try {
      return await readFile(join(this.dir, file), "utf8");
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  }
  async write(file: string, text: string) {
    await mkdir(this.dir, { recursive: true });
    await writeFile(join(this.dir, file), text, "utf8");
  }
  async remove(file: string) {
    await rm(join(this.dir, file), { force: true });
  }
}
