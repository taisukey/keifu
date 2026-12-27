/* CSS guard for the Pages sources (docs/).
   Two shapes must never come back:
   1. A class attribute token containing a dot (class="pg pg-x.en"):
      one dotted token never matches the compound selector it was
      written for, and the page's whole design silently dies.
   2. A .pg-*.en compound selector in a page <style> block: its
      specificity is +0,1,0 over the Japanese .pg-* form, so rules
      that are dormant in Japanese can fire in English only.
   The family's English wrappers use the suffix form (pg-x-en),
   whose specificity equals the Japanese form by construction. */
"use strict";
var fs = require("fs"), path = require("path");
var root = path.join(__dirname, "..", "docs");
var files = [];
(function walk(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (e.name === "node_modules" || e.name === "dist") return;
    var p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".md")) files.push(p);
  });
})(root);
var problems = [];
files.forEach(function (f) {
  var rel = path.relative(root, f);
  var src = fs.readFileSync(f, "utf8");
  // Documentation shows markup inside fenced code blocks; that text
  // is rendered as code, never as DOM, so it is out of scope.
  src = src.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
  var m, tok;
  var classRe = /(?<![:\w-])class="([^"]*)"/g;
  while ((m = classRe.exec(src))) {
    m[1].split(/\s+/).forEach(function (t) {
      if (t.includes(".")) problems.push(rel + ": class token \"" + t + "\" contains a dot");
    });
  }
  var styleRe = /<style[^>]*>([\s\S]*?)<\/style>/g;
  while ((m = styleRe.exec(src))) {
    var selRe = /\.pg-[A-Za-z0-9_-]+\.en(?![A-Za-z0-9_-])/g, s;
    while ((s = selRe.exec(m[1]))) problems.push(rel + ": compound selector \"" + s[0] + "\" in page styles");
  }
});
if (problems.length) {
  console.error("css-guard: FAILED");
  problems.forEach(function (p) { console.error("  " + p); });
  process.exit(1);
}
console.log("css-guard: " + files.length + " pages clean");
