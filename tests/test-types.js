/* Type-check the hand-written keifu.d.ts against a sample consumer
   (tests/ts-sample.ts) so the definitions cannot silently drift from
   the API they describe. Needs the TypeScript compiler: CI installs
   typescript --no-save; locally set KEIFU_TSC to a tsc path. Without
   a compiler this suite SKIPs, like the es5 and smoke suites. */
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process");
var root = path.join(__dirname, "..");
var candidates = [
  process.env.KEIFU_TSC || "",
  path.join(root, "node_modules", "typescript", "bin", "tsc"),
  "/tmp/guardtest/node_modules/typescript/bin/tsc"
];
var tsc = null;
for (var i = 0; i < candidates.length; i++) {
  if (candidates[i] && fs.existsSync(candidates[i])) { tsc = candidates[i]; break; }
}
if (!tsc) {
  console.log("test-types: SKIP (no TypeScript compiler found)");
} else {
  var r = cp.spawnSync(process.execPath, [tsc, "-p", path.join(__dirname, "tsconfig.json")], { encoding: "utf-8" });
  if (r.status === 0) {
    console.log("test-types: PASS (keifu.d.ts type-checks against tests/ts-sample.ts)");
  } else {
    console.log("test-types: FAIL");
    console.log((r.stdout || "") + (r.stderr || ""));
    process.exitCode = 1;
  }
}
