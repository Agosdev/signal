import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const html = readFileSync("out/index.html", "utf8");
const assets = new Set();
for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  const url = new URL(path, "https://agosdev.github.io/signal/");
  assert.equal(url.origin, "https://agosdev.github.io");
  assert(url.pathname.startsWith("/signal/"), path);
  const file = join("out", url.pathname.slice("/signal/".length));
  assert(statSync(file).isFile() && statSync(file).size > 0, file);
  assets.add(file);
}
for (const extension of [".css", ".js", ".svg"]) {
  assert([...assets].some((file) => file.endsWith(extension)), extension);
}
assert(statSync("out/.nojekyll").isFile());
console.log(`Verified ${assets.size} static references under /signal/.`);
