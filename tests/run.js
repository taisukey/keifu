/* Run every test-*.js suite in this directory as its own process.
   Run: node tests/run.js */
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process");
var files = fs.readdirSync(__dirname).filter(function (f) { return /^test-.*\.js$/.test(f); }).sort();
var failed = 0;
files.forEach(function (f) {
  var r = cp.spawnSync(process.execPath, [path.join(__dirname, f)], { stdio: "inherit" });
  if (r.status !== 0) { failed++; console.log("SUITE FAILED: " + f); }
});
console.log(files.length + " suites, " + (failed ? failed + " FAILED" : "all passed"));
process.exitCode = failed ? 1 : 0;
