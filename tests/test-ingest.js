"use strict";
/* Ingest reporting — values dropped at the door must not vanish
   silently. Since 0.19.3, a qty that does not coerce to a finite
   number is dropped from the edge (0.19.2 behaviour, kept) AND
   recorded; the host reads the record back with handle.issues().
   Needs the `jsdom` package (test-only; CI installs it). Without it
   this suite skips. */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-ingest: SKIP (jsdom not installed)");
  process.exit(0);
}

var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}

var dom = new JSDOM("<!DOCTYPE html><body><div id=\"m\"></div></body>",
  { pretendToBeVisual: true, url: "https://localhost/" });
global.window = dom.window;
global.document = dom.window.document;
global.requestAnimationFrame = dom.window.requestAnimationFrame;
global.cancelAnimationFrame = dom.window.cancelAnimationFrame;

dom.window.eval(fs.readFileSync(path.join(__dirname, "..", "keifu.js"), "utf8"));
var keifu = dom.window.keifu;
var box = document.getElementById("m");

function mount(data) {
  box.innerHTML = "";
  var el = document.createElement("div");
  box.appendChild(el);
  return keifu.mount(el, data, {});
}

var NODES = [
  { id: "a", label: "Parent" },
  { id: "b", label: "Child" },
  { id: "c", label: "Third" }
];

/* 1. A non-numeric qty is dropped from the edge but recorded,
      with the original value preserved. */
var h = mount({ nodes: NODES, edges: [{ from: "a", to: "b", qty: "abc" }] });
var iss = h.issues();
check("non-numeric qty records one issue", iss.length === 1);
check("issue kind is qty", iss.length === 1 && iss[0].kind === "qty");
check("issue names the edge", iss.length === 1 && iss[0].from === "a" && iss[0].to === "b");
check("issue keeps the original value", iss.length === 1 && iss[0].value === "abc");

/* 2. A markup-carrying qty is recorded too (and still creates no
      element — that half is test-security's job). */
h = mount({ nodes: NODES, edges: [{ from: "a", to: "b", qty: "<img src=x onerror=alert(1)>" }] });
iss = h.issues();
check("markup qty records one issue", iss.length === 1 && iss[0].value.indexOf("<img") === 0);

/* 3. Coercible values record nothing: numeric string, float, int. */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b", qty: "3" },
  { from: "a", to: "c", qty: 2.5 },
  { from: "b", to: "c", qty: 4 }
] });
check("coercible qty values record no issues", h.issues().length === 0);

/* 4. No qty at all records nothing. */
h = mount({ nodes: NODES, edges: [{ from: "a", to: "b" }] });
check("missing qty records no issue", h.issues().length === 0);

/* 5. Several bad values each get their own record. */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b", qty: "x" },
  { from: "a", to: "c", qty: "y" }
] });
check("each dropped qty is recorded", h.issues().length === 2);

/* 6. setData replaces the record: a clean dataset clears it. */
h.setData({ nodes: NODES, edges: [{ from: "a", to: "b", qty: 2 }] });
check("setData with clean data clears issues", h.issues().length === 0);
h.setData({ nodes: NODES, edges: [{ from: "a", to: "b", qty: "zz" }] });
check("setData with bad data records afresh", h.issues().length === 1);

/* 7. issues() hands out copies: mutating the result does not
      reach the library's own record. */
var got = h.issues();
got.push({ kind: "qty", from: "x", to: "y", value: "fake" });
got[0].value = "tampered";
var again = h.issues();
check("issues() returns copies", again.length === 1 && again[0].value === "zz");

console.log(failed ? ("test-ingest: " + failed + " FAILURES") : "test-ingest: PASS");
process.exit(failed ? 1 : 0);
