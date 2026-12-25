// Turns sharing with Thingamajig on and off (desktop app only), and sends the cells again after each change.
// Off until you turn it on; the choice is remembered.

import type { AppState } from "../state/appState.ts";
import type { Workspaces } from "../state/workspaces.ts";
import { shareCells, stopSharing } from "../storage/desktopStorage.ts";
import { shareSnapshot } from "./shareSnapshot.ts";

const SHARING_KEY = "gizmo:sharing";
const WAIT_MS = 100;

export class CellSharing {
  on = false;
  private state: AppState;
  private ws: Workspaces;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(state: AppState, ws: Workspaces) {
    this.state = state;
    this.ws = ws;
    state.onChange(() => this.sendSoon());
  }

  /** Turns sharing back on if it was on last time. */
  async restore(): Promise<void> {
    if (localStorage.getItem(SHARING_KEY) === "on") await this.set(true);
  }

  async set(on: boolean): Promise<void> {
    if (on) await this.send();
    else await stopSharing();
    this.on = on;
    localStorage.setItem(SHARING_KEY, on ? "on" : "off");
  }

  private sendSoon(): void {
    if (!this.on || this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      if (this.on) void this.send();
    }, WAIT_MS);
  }

  private send(): Promise<void> {
    return shareCells(JSON.stringify(shareSnapshot(this.state.wb, this.state.grid, this.ws.links.list())));
  }
}
