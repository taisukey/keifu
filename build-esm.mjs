/* Generate keifu.mjs (ES module) from keifu.js (single-file UMD-style),
   and keep the version's other homes in sync. The version has exactly
   one source: the version field of the global.keifu line in keifu.js.
   This script propagates it to keifu.mjs, package.json and the docs
   copy (docs/keifu.js), so a release bumps one string and runs this. */
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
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
const m = src.match(
  /global\.keifu = \{ mount: mount, registerView: registerView, fromMermaid: fromMermaid, fromDOT: fromDOT, fromTimeline: fromTimeline, toMermaid: buildMermaid, toTimeline: buildTimeline, version: "([\d.]+)" \};/
);
if (!m) throw new Error("global.keifu line shape changed; update build-esm.mjs");
const version = m[1];
src = src.replace(
  m[0],
  'export { mount, registerView, fromMermaid, fromDOT, fromTimeline, buildMermaid as toMermaid, buildTimeline as toTimeline };\nexport const version = "' + version + '";'
);
if (!src.includes("export { mount, registerView, fromMermaid")) throw new Error("export transform failed");
if (src.includes("global.keifu")) throw new Error("global export leaked into the ESM output");
src = src.replace(
  "/* keifu",
  "/* keifu.mjs — generated from keifu.js by build-esm.mjs; do not edit directly.\n   keifu"
);
writeFileSync(dir + "/keifu.mjs", src);
console.log("keifu.mjs written");

const pkgPath = dir + "/package.json";
const pkg = readFileSync(pkgPath, "utf8");
const pkg2 = pkg.replace(/"version":"[\d.]+"/, '"version":"' + version + '"');
if (pkg2 === pkg && !pkg.includes('"version":"' + version + '"')) throw new Error("package.json version not found");
writeFileSync(pkgPath, pkg2);
copyFileSync(dir + "/keifu.js", dir + "/docs/keifu.js");

const a11yPath = dir + "/ACCESSIBILITY.md";
const a11y = readFileSync(a11yPath, "utf8");
const a11y2 = a11y.replace(/describes keifu [\d.]+/, "describes keifu " + version);
if (a11y2 === a11y && !a11y.includes("describes keifu " + version)) throw new Error("ACCESSIBILITY.md version line not found");
writeFileSync(a11yPath, a11y2);
console.log("package.json, docs/keifu.js and ACCESSIBILITY.md synced to " + version);
