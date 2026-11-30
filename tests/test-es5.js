"use strict";
/* ES5 grammar guard for keifu.js.
   keifu promises to run on old Safari (iOS 9 class). Two parse-level
   killers are guarded here:
   1. Post-ES5 syntax (let/const/arrow/class/template literals ...) —
      caught by parsing with an ES5 grammar.
   2. Function declarations inside bare blocks — legal ES6, a
      SyntaxError for ES5-generation parsers in strict mode, and the
      exact construct that once killed keifu on an iPad 3. Acorn's ES5
      mode tolerates it, so the AST is walked for it explicitly.
   Needs the `acorn` package (test-only; CI installs it with
   `npm install --no-save`). Without it this suite skips. */
var fs = require("fs");
var path = require("path");

var acorn;
try { acorn = require("acorn"); } catch (e) {
  console.log("test-es5: SKIP (acorn not installed)");
  process.exit(0);
}

var src = fs.readFileSync(path.join(__dirname, "..", "keifu.js"), "utf8");
var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}

var ast = null;
try {
  ast = acorn.parse(src, { ecmaVersion: 5 });
  check("keifu.js parses under an ES5 grammar", true);
} catch (e) {
  check("keifu.js parses under an ES5 grammar (" + e.message + ")", false);
}

if (ast) {
  var bad = [];
  (function walk(node, parent, grand) {
    if (!node || typeof node.type !== "string") return;
    if (node.type === "FunctionDeclaration" && parent && parent.type === "BlockStatement") {
      var isFuncBody = grand &&
        (grand.type === "FunctionDeclaration" || grand.type === "FunctionExpression") &&
        grand.body === parent;
      if (!isFuncBody) bad.push(node.id ? node.id.name : "(anonymous)");
    }
    Object.keys(node).forEach(function (k) {
      var v = node[k];
      if (Array.isArray(v)) v.forEach(function (c) { walk(c, node, parent); });
      else if (v && typeof v.type === "string") walk(v, node, parent);
    });
  })(ast, null, null);
  check("no function declarations inside bare blocks" +
    (bad.length ? " (found: " + bad.join(", ") + ")" : ""), bad.length === 0);
}

console.log(failed ? "test-es5: " + failed + " FAILED" : "test-es5: all passed");
process.exit(failed ? 1 : 0);
