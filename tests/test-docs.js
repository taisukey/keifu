/* docs/keifu.js is the copy build-esm.mjs makes of keifu.js for the
   Pages site. If the two ever drift, the published demo would run a
   different library than the package. Byte-compare them. */
"use strict";
var fs = require("fs"), path = require("path");
var root = path.join(__dirname, "..");
var a = fs.readFileSync(path.join(root, "keifu.js"));
var b = fs.readFileSync(path.join(root, "docs", "keifu.js"));
if (a.equals(b)) {
  console.log("test-docs: PASS (docs/keifu.js identical to keifu.js, " + a.length + " bytes)");
} else {
  console.log("test-docs: FAIL (docs/keifu.js differs from keifu.js — run node build-esm.mjs)");
  process.exitCode = 1;
}
