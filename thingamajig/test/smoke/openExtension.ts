// Smoke-test helper: starts Chromium with the built extension, a test page, and a stand-in for Gizmo.
// Needs Chromium itself: Google Chrome no longer loads extensions from the command line.
// Uses THINGAMAJIG_CHROMIUM if set, otherwise Playwright's own Chromium.

import { chromium, type BrowserContext, type Page, type Worker } from "playwright-core";
import { createServer, type Server } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { SharedCells } from "../../src/gizmo/cellsTypes.ts";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "../../dist");

export interface Opened { context: BrowserContext; page: Page; background: Worker; url: string; close(): Promise<void> }

export async function openExtension(): Promise<Opened> {
  const site = createServer((_q, r) => r.setHeader("Content-Type", "text/html").end(readFileSync(join(here, "form.html"))));
  // The extension may always reach 127.0.0.1, so the test can skip the real toolbar click.
  const url = `http://127.0.0.1:${await listen(site, 0)}/`;
  const profile = mkdtempSync(join(tmpdir(), "thingamajig-"));
  const executablePath = [process.env.THINGAMAJIG_CHROMIUM, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
  const context = await chromium.launchPersistentContext(profile, {
    ...(executablePath ? { executablePath } : { channel: "chromium" }),
    args: ["--no-sandbox", `--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
  });
  const background = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker");
  const page = context.pages()[0] ?? await context.newPage();
  await page.goto(url);
  return {
    context, page, background, url,
    async close() {
      await context.close();
      site.close();
      rmSync(profile, { recursive: true, force: true });
    },
  };
}

/** Opens Thingamajig for the page, as the toolbar button does. */
export async function openThingamajig(o: Opened): Promise<Page> {
  const opened = o.context.waitForEvent("page");
  await o.background.evaluate(async (url) => {
    const [tab] = await chrome.tabs.query({ url: url + "*" });
    (chrome.action.onClicked as unknown as { dispatch(tab: chrome.tabs.Tab): void }).dispatch(tab);
  }, o.url);
  const win = await opened;
  await win.waitForSelector("#rows tr");
  return win;
}

/** Answers like Gizmo's share.rs does. */
export async function fakeGizmo(cells: SharedCells): Promise<Server> {
  const server = createServer((q, r) => {
    if (q.url !== "/cells" || q.headers["x-thingamajig"] !== "1") return r.writeHead(403).end();
    r.setHeader("Content-Type", "application/json").end(JSON.stringify(cells));
  });
  await listen(server, 47615);
  return server;
}

async function listen(server: Server, port: number): Promise<number> {
  await new Promise<void>((done, fail) => server.once("error", fail).listen(port, "127.0.0.1", done));
  return (server.address() as { port: number }).port;
}
