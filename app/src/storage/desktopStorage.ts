// Saves workspaces as real files in Documents/Gizmo when running as the desktop app.
// The file work happens in Rust (desktop/src-tauri/src/files.rs); this just calls it.

import { invoke } from "@tauri-apps/api/core";
import type { StorageAdapter } from "../engine.ts";

export class DesktopStorage implements StorageAdapter {
  list(): Promise<string[]> {
    return invoke<string[]>("list_files");
  }
  read(file: string): Promise<string | null> {
    return invoke<string | null>("read_file", { name: file });
  }
  write(file: string, text: string): Promise<void> {
    return invoke<void>("write_file", { name: file, text });
  }
  remove(file: string): Promise<void> {
    return invoke<void>("remove_file", { name: file });
  }
}

/** True when running inside the desktop app rather than a browser. */
export function isDesktop(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

/** The folder workspaces are saved in (desktop only). */
export function filesFolder(): Promise<string> {
  return invoke<string>("files_folder");
}

/** Keeps the window above others (true) or lets it go behind (false). */
export function setPinned(pinned: boolean): Promise<boolean> {
  return invoke<boolean>("set_pinned", { pinned });
}

/** Lets Thingamajig read these cells from this computer (see desktop/src-tauri/src/share.rs). */
export function shareCells(cells: string): Promise<void> {
  return invoke<void>("share_cells", { cells });
}

/** Takes the shared cells away again. */
export function stopSharing(): Promise<void> {
  return invoke<void>("stop_sharing");
}
