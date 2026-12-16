// Builds the web version into dist/: one script (gizmo.js), one stylesheet (gizmo.css) and index.html.
// The script is a plain (non-module) bundle so the page also works when opened straight from disk.

import { build } from "esbuild";
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
mkdirSync(out, { recursive: true });

await build({
  entryPoints: [join(root, "src/main.ts")],
  bundle: true,
  format: "iife",
  target: "es2022",
  minify: process.argv.includes("--minify"),
  sourcemap: !process.argv.includes("--minify"),
  outfile: join(out, "gizmo.js"),
  logLevel: "warning",
});

const styleDir = join(root, "src/styles");
const order = ["base.css", ...readdirSync(styleDir).filter((f) => f.endsWith(".css") && f !== "base.css").sort()];
writeFileSync(join(out, "gizmo.css"), order.map((f) => `/* ${f} */\n` + readFileSync(join(styleDir, f), "utf8")).join("\n"));
copyFileSync(join(root, "index.html"), join(out, "index.html"));
console.log("Built dist/ (index.html, gizmo.js, gizmo.css)");
