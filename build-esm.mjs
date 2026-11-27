/* Generate keifu.mjs (ES module) from keifu.js (single-file UMD-style).
   The implementation is identical; only the wrapper changes. */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
let src = readFileSync(dir + "/keifu.js", "utf8");

const openTag = "(function (global) {";
const closeTag = '})(typeof window !== "undefined" ? window : this);';
if (!src.startsWith("/*") || !src.includes(openTag) || !src.trimEnd().endsWith(closeTag)) {
  throw new Error("keifu.js wrapper shape changed; update build-esm.mjs");
}
src = src.replace(openTag, "");
src = src.trimEnd().slice(0, -closeTag.length);
src = src.replace(
  /global\.keifu = \{ mount: mount, version: "([\d.]+)" \};/,
  'export { mount };\nexport const version = "$1";'
);
if (!src.includes("export { mount };")) throw new Error("export transform failed");
if (src.includes("global.keifu")) throw new Error("global export leaked into the ESM output");
src = src.replace(
  "/* keifu",
  "/* keifu.mjs — generated from keifu.js by build-esm.mjs; do not edit directly.\n   keifu"
);
writeFileSync(dir + "/keifu.mjs", src);
console.log("keifu.mjs written");
