// Builds the extension into dist/, the folder you load in the browser.

import { build } from "esbuild";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await build({
  entryPoints: {
    background: join(root, "src/background.ts"),
    page: join(root, "src/page/main.ts"),
    window: join(root, "src/window/main.ts"),
  },
  bundle: true,
  format: "iife",
  target: "chrome116",
  outdir: out,
  logLevel: "warning",
});

const styles = join(root, "src/styles");
writeFileSync(join(out, "window.css"), readdirSync(styles).sort().map((f) => readFileSync(join(styles, f), "utf8")).join("\n"));
for (const f of ["manifest.json", "icons"]) cpSync(join(root, f), join(out, f), { recursive: true, filter: (p) => !p.endsWith(".svg") });
cpSync(join(root, "src/window/window.html"), join(out, "window.html"));
console.log("Built dist/ (load this folder in the browser)");
