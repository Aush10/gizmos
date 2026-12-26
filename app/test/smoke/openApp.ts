// Smoke-test helper: opens the built app (dist/index.html) in headless Chrome.
// Uses the Chrome already installed on the machine (set GIZMO_CHROME to point somewhere else).

import { chromium, type Browser, type Page } from "playwright-core";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { existsSync } from "node:fs";

const CANDIDATES = [process.env.GIZMO_CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:/Program Files/Google/Chrome/Application/chrome.exe"].filter(Boolean) as string[];

export async function openApp(): Promise<{ browser: Browser; page: Page; errors: string[] }> {
  const executablePath = CANDIDATES.find((p) => existsSync(p));
  if (!executablePath) throw new Error("No Chrome found for the smoke test. Set GIZMO_CHROME to its path.");
  const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 520, height: 320 } });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  const file = join(dirname(fileURLToPath(import.meta.url)), "../../dist/index.html");
  await page.goto(pathToFileURL(file).href);
  await page.waitForSelector("table.grid td");
  return { browser, page, errors };
}

/** The text shown in a cell, e.g. cellText(page, 1, 0) for A2. */
export async function cellText(page: Page, row: number, col: number): Promise<string> {
  return page.locator(`td[data-row="${row}"][data-col="${col}"] .text`).innerText();
}

/** Right-clicks the active-cell box at the top, which opens the Gizmo menu, and picks an item from it. */
export async function gizmoMenu(page: Page, item: string): Promise<void> {
  await page.click(".formula-bar .address", { button: "right" });
  await page.click(`.gizmo-menu .menu-item:has-text("${item}")`);
}
